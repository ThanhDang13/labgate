import { Injectable } from "@nestjs/common";
import { DatabaseTransaction } from "@yasa/nest-drizzle";
import { eq } from "drizzle-orm";
import {
  primaryDatabase,
  type PrimaryTransactionHost
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import type { DeviceAuditLogRepository } from "@labgate/api/modules/access-control/application/ports";
import {
  DeviceAuditLog,
  DeviceAuditEvent
} from "@labgate/api/modules/access-control/domain/entities/device-audit-log";
import {
  DeviceAuditLogId,
  DeviceId,
  UserId
} from "@labgate/api/modules/access-control/domain/value-objects";

@Injectable()
export class DrizzleDeviceAuditLogRepository implements DeviceAuditLogRepository {
  constructor(
    @DatabaseTransaction(primaryDatabase)
    private readonly txHost: PrimaryTransactionHost
  ) {}

  async save(log: DeviceAuditLog): Promise<void> {
    await this.txHost.tx.insert(schemas.deviceAuditLogs).values({
      id: log.id.toString(),
      deviceId: log.deviceId.toString(),
      userId: log.userId.toString(),
      event: log.event,
      performedBy: log.performedBy.toString(),
      metadata: log.metadata ? JSON.stringify(log.metadata) : null,
      timestamp: log.timestamp.toISOString(),
      createdAt: log.createdAt.toISOString(),
      updatedAt: log.updatedAt.toISOString()
    });
  }

  async findById(id: DeviceAuditLogId): Promise<DeviceAuditLog | null> {
    const row = await this.txHost.tx.query.deviceAuditLogs.findFirst({
      where: eq(schemas.deviceAuditLogs.id, id.toString())
    });

    if (!row) {
      return null;
    }

    return DeviceAuditLog.rehydrate({
      id: row.id,
      deviceId: row.deviceId,
      userId: row.userId,
      event: row.event as DeviceAuditEvent,
      performedBy: row.performedBy,
      metadata: row.metadata ? JSON.parse(row.metadata as string) : null,
      timestamp: new Date(row.timestamp),
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }

  async findByDeviceId(deviceId: DeviceId): Promise<DeviceAuditLog[]> {
    const rows = await this.txHost.tx.query.deviceAuditLogs.findMany({
      where: eq(schemas.deviceAuditLogs.deviceId, deviceId.toString()),
      orderBy: (logs, { desc }) => [desc(logs.timestamp)]
    });

    return rows.map((row) =>
      DeviceAuditLog.rehydrate({
        id: row.id,
        deviceId: row.deviceId,
        userId: row.userId,
        event: row.event as DeviceAuditEvent,
        performedBy: row.performedBy,
        metadata: row.metadata ? JSON.parse(row.metadata as string) : null,
        timestamp: new Date(row.timestamp),
        createdAt: new Date(row.createdAt),
        updatedAt: new Date(row.updatedAt)
      })
    );
  }

  async findByUserId(userId: UserId): Promise<DeviceAuditLog[]> {
    const rows = await this.txHost.tx.query.deviceAuditLogs.findMany({
      where: eq(schemas.deviceAuditLogs.userId, userId.toString()),
      orderBy: (logs, { desc }) => [desc(logs.timestamp)]
    });

    return rows.map((row) =>
      DeviceAuditLog.rehydrate({
        id: row.id,
        deviceId: row.deviceId,
        userId: row.userId,
        event: row.event as DeviceAuditEvent,
        performedBy: row.performedBy,
        metadata: row.metadata ? JSON.parse(row.metadata as string) : null,
        timestamp: new Date(row.timestamp),
        createdAt: new Date(row.createdAt),
        updatedAt: new Date(row.updatedAt)
      })
    );
  }
}
