import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq, and, sql, desc } from "drizzle-orm";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { ACCESS_DECISION } from "@labgate/shared";
import { GetMyAccessSummaryQuery } from "@labgate/api/modules/access-control/application/queries/get-my-access-summary.query";
import { GetMyAccessSummaryPolicy } from "@labgate/api/modules/access-control/application/policies/get-my-access-summary.policy";

@QueryHandler(GetMyAccessSummaryQuery)
export class GetMyAccessSummaryHandler implements IQueryHandler<GetMyAccessSummaryQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<GetMyAccessSummaryQuery>(GetMyAccessSummaryPolicy)
  async execute(query: GetMyAccessSummaryQuery) {
    // userId always comes from the JWT - a student can only see their own summary
    const { userId } = query.payload;

    // A practice session is one distinct granted visit per room per day.
    // Access-log timestamps are always ISO-8601 with "Z" suffix, so text
    // max()/ordering is chronologically correct.
    const rows = await this.db
      .select({
        roomId: schemas.accessLogs.roomId,
        name: schemas.rooms.name,
        sessions: sql<number>`count(distinct (${schemas.accessLogs.timestamp})::date)`,
        lastVisit: sql<string>`max(${schemas.accessLogs.timestamp})`
      })
      .from(schemas.accessLogs)
      .innerJoin(schemas.rooms, eq(schemas.rooms.id, schemas.accessLogs.roomId))
      .where(
        and(
          eq(schemas.accessLogs.userId, userId),
          eq(schemas.accessLogs.decision, ACCESS_DECISION.GRANTED)
        )
      )
      .groupBy(schemas.accessLogs.roomId, schemas.rooms.name)
      .orderBy(desc(sql`max(${schemas.accessLogs.timestamp})`));

    const byRoom = rows.map((row) => ({
      roomId: row.roomId,
      name: row.name,
      sessions: Number(row.sessions),
      lastVisit: row.lastVisit
    }));

    return {
      totalSessions: byRoom.reduce((total, room) => total + room.sessions, 0),
      byRoom
    };
  }
}
