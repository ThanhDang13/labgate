import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq, and, desc } from "drizzle-orm";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { ListAccessLogsQuery } from "@labgate/api/modules/access-control/application/queries/list-access-logs.query";
import { ListAccessLogsPolicy } from "@labgate/api/modules/access-control/application/policies/list-access-logs.policy";

@QueryHandler(ListAccessLogsQuery)
export class ListAccessLogsHandler implements IQueryHandler<ListAccessLogsQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<ListAccessLogsQuery>(ListAccessLogsPolicy)
  async execute(query: ListAccessLogsQuery) {
    const { roomId, userId, limit = 100, offset = 0 } = query.payload;

    const conditions = [];

    if (roomId) {
      conditions.push(eq(schemas.accessLogs.roomId, roomId));
    }

    if (userId) {
      conditions.push(eq(schemas.accessLogs.userId, userId));
    }

    const logs = await this.db.query.accessLogs.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: [desc(schemas.accessLogs.createdAt)],
      limit,
      offset
    });

    return logs.map((log) => ({
      id: log.id,
      deviceId: log.deviceId,
      roomId: log.roomId,
      userId: log.userId,
      timestamp: log.timestamp,
      decision: log.decision,
      reason: log.reason,
      createdAt: log.createdAt
    }));
  }
}
