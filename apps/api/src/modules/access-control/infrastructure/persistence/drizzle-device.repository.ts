import { Injectable } from "@nestjs/common";
import { eq, and } from "drizzle-orm";
import { DatabaseTransaction } from "@yasa/nest-drizzle";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { Device } from "@labgate/api/modules/access-control/domain/entities";
import { DeviceRepository } from "@labgate/api/modules/access-control/application/ports";
import { UserId, DeviceId } from "@labgate/api/modules/access-control/domain/value-objects";
import { DEVICE_STATUS } from "@labgate/shared";
import {
  primaryDatabase,
  type PrimaryTransactionHost
} from "@labgate/api/integrations/database/database.config";

@Injectable()
export class DrizzleDeviceRepository implements DeviceRepository {
  constructor(
    @DatabaseTransaction(primaryDatabase)
    private readonly txHost: PrimaryTransactionHost
  ) {}

  async save(device: Device): Promise<void> {
    const deviceId = device.id.toString();

    await this.txHost.tx
      .insert(schemas.devices)
      .values({
        id: deviceId,
        userId: device.userId.toString(),
        publicKey: device.publicKey.toString(),
        status: device.status,
        registeredAt: device.registeredAt.toISOString(),
        revokedAt: device.revokedAt?.toISOString(),
        createdAt: device.createdAt.toISOString(),
        updatedAt: device.updatedAt.toISOString()
      })
      .onConflictDoUpdate({
        target: schemas.devices.id,
        set: {
          status: device.status,
          revokedAt: device.revokedAt?.toISOString(),
          updatedAt: device.updatedAt.toISOString()
        }
      });
  }

  async findById(id: DeviceId): Promise<Device | null> {
    const row = await this.txHost.tx.query.devices.findFirst({
      where: eq(schemas.devices.id, id.toString())
    });

    if (!row) return null;

    return Device.rehydrate({
      id: row.id,
      userId: row.userId,
      publicKey: row.publicKey,
      status: row.status,
      registeredAt: new Date(row.registeredAt),
      revokedAt: row.revokedAt ? new Date(row.revokedAt) : null,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }

  async findActiveByUserId(userId: UserId): Promise<Device | null> {
    const row = await this.txHost.tx.query.devices.findFirst({
      where: and(
        eq(schemas.devices.userId, userId.toString()),
        eq(schemas.devices.status, DEVICE_STATUS.ACTIVE)
      )
    });

    if (!row) return null;

    return Device.rehydrate({
      id: row.id,
      userId: row.userId,
      publicKey: row.publicKey,
      status: row.status,
      registeredAt: new Date(row.registeredAt),
      revokedAt: row.revokedAt ? new Date(row.revokedAt) : null,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }

  async revokeAllByUserId(userId: UserId): Promise<void> {
    const now = new Date();

    await this.txHost.tx
      .update(schemas.devices)
      .set({
        status: DEVICE_STATUS.REVOKED,
        revokedAt: now.toISOString(),
        updatedAt: now.toISOString()
      })
      .where(
        and(
          eq(schemas.devices.userId, userId.toString()),
          eq(schemas.devices.status, DEVICE_STATUS.ACTIVE)
        )
      );
  }
}
