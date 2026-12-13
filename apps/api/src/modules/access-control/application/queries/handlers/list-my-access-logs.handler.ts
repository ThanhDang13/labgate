import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq, and, sql, gte, lte } from "drizzle-orm";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { ListMyAccessLogsQuery } from "@labgate/api/modules/access-control/application/queries/list-my-access-logs.query";
import { ListMyAccessLogsPolicy } from "@labgate/api/modules/access-control/application/policies/list-my-access-logs.policy";

@QueryHandler(ListMyAccessLogsQuery)
export class ListMyAccessLogsHandler implements IQueryHandler<ListMyAccessLogsQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<ListMyAccessLogsQuery>(ListMyAccessLogsPolicy)
  async execute(query: ListMyAccessLogsQuery) {
    // userId always comes from the JWT - a student can only see their own logs
    const { userId, roomId, from, to, pageIndex, pageSize, sortBy, order } = query.payload;
    const offset = pageIndex * pageSize;

    const sortColumn =
      sortBy === "timestamp"
        ? schemas.accessLogs.timestamp
        : sortBy === "decision"
          ? schemas.accessLogs.decision
          : schemas.accessLogs.createdAt;

    const orderFn = order === "asc" ? sql`asc` : sql`desc`;

    const conditions = [eq(schemas.accessLogs.userId, userId)];

    if (roomId) {
      conditions.push(eq(schemas.accessLogs.roomId, roomId));
    }

    if (from) {
      conditions.push(gte(schemas.accessLogs.timestamp, from));
    }

    if (to) {
      conditions.push(lte(schemas.accessLogs.timestamp, to));
    }

    const whereClause = and(...conditions);

    const logs = await this.db
      .select({
        id: schemas.accessLogs.id,
        deviceId: schemas.accessLogs.deviceId,
        roomId: schemas.accessLogs.roomId,
        roomName: schemas.rooms.name,
        building: schemas.rooms.building,
        floor: schemas.rooms.floor,
        userId: schemas.accessLogs.userId,
        timestamp: schemas.accessLogs.timestamp,
        decision: schemas.accessLogs.decision,
        reason: schemas.accessLogs.reason,
        reasonCode: schemas.accessLogs.reasonCode,
        createdAt: schemas.accessLogs.createdAt
      })
      .from(schemas.accessLogs)
      .innerJoin(schemas.rooms, eq(schemas.rooms.id, schemas.accessLogs.roomId))
      .where(whereClause)
      .orderBy(sql`${sortColumn} ${orderFn}`)
      .limit(pageSize)
      .offset(offset);

    const [countResult] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(schemas.accessLogs)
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
