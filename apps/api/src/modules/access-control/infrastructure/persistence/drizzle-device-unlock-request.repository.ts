import { Injectable } from "@nestjs/common";
import { eq, and } from "drizzle-orm";
import { DatabaseTransaction } from "@yasa/nest-drizzle";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { DeviceUnlockRequest } from "@labgate/api/modules/access-control/domain/entities";
import { DeviceUnlockRequestRepository } from "@labgate/api/modules/access-control/application/ports";
import {
  UserId,
  DeviceUnlockRequestId
} from "@labgate/api/modules/access-control/domain/value-objects";
import { DEVICE_UNLOCK_REQUEST_STATUS } from "@labgate/shared";
import {
  primaryDatabase,
  type PrimaryTransactionHost
} from "@labgate/api/integrations/database/database.config";

@Injectable()
export class DrizzleDeviceUnlockRequestRepository implements DeviceUnlockRequestRepository {
  constructor(
    @DatabaseTransaction(primaryDatabase)
    private readonly txHost: PrimaryTransactionHost
  ) {}

  async save(request: DeviceUnlockRequest): Promise<void> {
    await this.txHost.tx
      .insert(schemas.deviceUnlockRequests)
      .values({
        id: request.id.toString(),
        userId: request.userId.toString(),
        status: request.status,
        reason: request.reason,
        requestedAt: request.requestedAt.toISOString(),
        resolvedAt: request.resolvedAt?.toISOString() ?? null,
        resolvedBy: request.resolvedBy?.toString() ?? null,
        createdAt: request.createdAt.toISOString(),
        updatedAt: request.updatedAt.toISOString()
      })
      .onConflictDoUpdate({
        target: schemas.deviceUnlockRequests.id,
        set: {
          status: request.status,
          reason: request.reason,
          resolvedAt: request.resolvedAt?.toISOString() ?? null,
          resolvedBy: request.resolvedBy?.toString() ?? null,
          updatedAt: request.updatedAt.toISOString()
        }
      });
  }

  async findById(id: DeviceUnlockRequestId): Promise<DeviceUnlockRequest | null> {
    const [row] = await this.txHost.tx
      .select()
      .from(schemas.deviceUnlockRequests)
      .where(eq(schemas.deviceUnlockRequests.id, id.toString()))
      .limit(1)
      .for("update");

    if (!row) return null;

    return this.rehydrate(row);
  }

  async findPendingByUserId(userId: UserId): Promise<DeviceUnlockRequest | null> {
    const [row] = await this.txHost.tx
      .select()
      .from(schemas.deviceUnlockRequests)
      .where(
        and(
          eq(schemas.deviceUnlockRequests.userId, userId.toString()),
          eq(schemas.deviceUnlockRequests.status, DEVICE_UNLOCK_REQUEST_STATUS.PENDING)
        )
      )
      .limit(1);

    if (!row) return null;

    return this.rehydrate(row);
  }

  private rehydrate(row: typeof schemas.deviceUnlockRequests.$inferSelect): DeviceUnlockRequest {
    return DeviceUnlockRequest.rehydrate({
      id: row.id,
      userId: row.userId,
      status: row.status,
      reason: row.reason,
      requestedAt: new Date(row.requestedAt),
      resolvedAt: row.resolvedAt ? new Date(row.resolvedAt) : null,
      resolvedBy: row.resolvedBy,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }
}
