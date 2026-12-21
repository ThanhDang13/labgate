import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq, and, or, ilike, sql } from "drizzle-orm";
import {
  primaryDatabase,
  type DrizzleDatabase,
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { ListAccessLogsQuery } from "@labgate/api/modules/access-control/application/queries/list-access-logs.query";
import { ListAccessLogsPolicy } from "@labgate/api/modules/access-control/application/policies/list-access-logs.policy";

// Vietnamese vowel and tone marks after Unicode decomposition.
const vietnameseMarks = "\u0300\u0301\u0302\u0303\u0306\u0309\u031b\u0323";
const ignoredMarks = new RegExp(`[${vietnameseMarks}]`, "g");

@QueryHandler(ListAccessLogsQuery)
export class ListAccessLogsHandler implements IQueryHandler<ListAccessLogsQuery> {
  constructor(
    @Database(primaryDatabase) private readonly db: DrizzleDatabase,
  ) {}

  @Authorize<ListAccessLogsQuery>(ListAccessLogsPolicy)
  async execute(query: ListAccessLogsQuery) {
    const { roomId, userId, userSearch, pageIndex, pageSize, sortBy, order } =
      query.payload;
    const offset = pageIndex * pageSize;

    const sortColumn =
      sortBy === "timestamp"
        ? schemas.accessLogs.timestamp
        : sortBy === "decision"
          ? schemas.accessLogs.decision
          : schemas.accessLogs.createdAt;

    const orderFn = order === "asc" ? sql`asc` : sql`desc`;

    const conditions = [];

    if (roomId) {
      conditions.push(eq(schemas.accessLogs.roomId, roomId));
    }

    if (userId) {
      conditions.push(eq(schemas.accessLogs.userId, userId));
    }

    const term = userSearch?.trim();
    if (term) {
      const name = term
        .normalize("NFD")
        .replace(ignoredMarks, "")
        .replace(/[đĐ]/g, "d");
      // Escape LIKE wildcards; % and _ are literal characters here.
      const contains = (text: string) => `%${text.replace(/[\\%_]/g, "\\$&")}%`;
      const nameColumn = sql`translate(normalize(${schemas.users.fullname}, NFD), ${"đĐ" + vietnameseMarks}, 'dD')`;
      conditions.push(
        or(
          name ? ilike(nameColumn, contains(name)) : undefined,
          ilike(schemas.users.studentId, contains(term)),
        ),
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const logs = await this.db
      .select({
        id: schemas.accessLogs.id,
        deviceId: schemas.accessLogs.deviceId,
        roomId: schemas.accessLogs.roomId,
        roomName: schemas.rooms.name,
        building: schemas.rooms.building,
        floor: schemas.rooms.floor,
        userId: schemas.accessLogs.userId,
        user: {
          fullname: schemas.users.fullname,
          studentId: schemas.users.studentId,
        },
        timestamp: schemas.accessLogs.timestamp,
        decision: schemas.accessLogs.decision,
        reason: schemas.accessLogs.reason,
        reasonCode: schemas.accessLogs.reasonCode,
        createdAt: schemas.accessLogs.createdAt,
      })
      .from(schemas.accessLogs)
      .innerJoin(schemas.rooms, eq(schemas.rooms.id, schemas.accessLogs.roomId))
      .leftJoin(schemas.users, eq(schemas.users.id, schemas.accessLogs.userId))
      .where(whereClause)
      .orderBy(
        sql`${sortColumn} ${orderFn}`,
        sql`${schemas.accessLogs.id} ${orderFn}`,
      )
      .limit(pageSize)
      .offset(offset);

    const [countResult] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(schemas.accessLogs)
      .innerJoin(schemas.rooms, eq(schemas.rooms.id, schemas.accessLogs.roomId))
      .leftJoin(schemas.users, eq(schemas.users.id, schemas.accessLogs.userId))
      .where(whereClause);

    const totalCount = Number(countResult.count);
    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      data: logs,
      ...(term ? { appliedUserSearch: term } : {}),
      meta: {
        pageIndex,
        pageSize,
        totalCount,
        totalPages,
      },
    };
  }
}
