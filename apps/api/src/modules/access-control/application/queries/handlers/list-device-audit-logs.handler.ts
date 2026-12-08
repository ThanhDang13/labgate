import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Injectable } from "@nestjs/common";
import { Database } from "@yasa/nest-drizzle";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { eq, and, sql } from "drizzle-orm";
import { ListDeviceAuditLogsQuery } from "@labgate/api/modules/access-control/application/queries/list-device-audit-logs.query";

@QueryHandler(ListDeviceAuditLogsQuery)
@Injectable()
export class ListDeviceAuditLogsHandler implements IQueryHandler<ListDeviceAuditLogsQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  async execute(query: ListDeviceAuditLogsQuery) {
    const { deviceId, userId, pageIndex, pageSize, sortBy, order } = query.payload;
    const offset = pageIndex * pageSize;

    const sortColumn =
      sortBy === "timestamp"
        ? schemas.deviceAuditLogs.timestamp
        : sortBy === "event"
          ? schemas.deviceAuditLogs.event
          : schemas.deviceAuditLogs.createdAt;

    const orderFn = order === "asc" ? sql`asc` : sql`desc`;

    // Build where conditions
    const conditions = [];
    if (deviceId) {
      conditions.push(eq(schemas.deviceAuditLogs.deviceId, deviceId));
    }
    if (userId) {
      conditions.push(eq(schemas.deviceAuditLogs.userId, userId));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const logs = await this.db
      .select({
        id: schemas.deviceAuditLogs.id,
        deviceId: schemas.deviceAuditLogs.deviceId,
        userId: schemas.deviceAuditLogs.userId,
        event: schemas.deviceAuditLogs.event,
        performedBy: schemas.deviceAuditLogs.performedBy,
        metadata: schemas.deviceAuditLogs.metadata,
        timestamp: schemas.deviceAuditLogs.timestamp,
        createdAt: schemas.deviceAuditLogs.createdAt,
        updatedAt: schemas.deviceAuditLogs.updatedAt
      })
      .from(schemas.deviceAuditLogs)
      .where(whereClause)
      .orderBy(sql`${sortColumn} ${orderFn}`)
      .limit(pageSize)
      .offset(offset);

    const [countResult] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(schemas.deviceAuditLogs)
      .where(whereClause);

    const totalCount = Number(countResult.count);
    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      data: logs,
      meta: {
        pageIndex,
        pageSize,
        totalCount,
        totalPages
      }
    };
  }
}
