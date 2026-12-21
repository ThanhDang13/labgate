import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Injectable } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { alias } from "drizzle-orm/pg-core";
import { Database } from "@yasa/nest-drizzle";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { eq, and, or, ilike, sql } from "drizzle-orm";
import { ListDeviceAuditLogsQuery } from "@labgate/api/modules/access-control/application/queries/list-device-audit-logs.query";
import { ListDeviceAuditLogsPolicy } from "@labgate/api/modules/access-control/application/policies/list-device-audit-logs.policy";

const actor = alias(schemas.users, "device_audit_actor");

// Vietnamese vowel and tone marks after Unicode decomposition.
const vietnameseMarks = "\u0300\u0301\u0302\u0303\u0306\u0309\u031b\u0323";
const ignoredMarks = new RegExp(`[${vietnameseMarks}]`, "g");

@QueryHandler(ListDeviceAuditLogsQuery)
@Injectable()
export class ListDeviceAuditLogsHandler implements IQueryHandler<ListDeviceAuditLogsQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<ListDeviceAuditLogsQuery>(ListDeviceAuditLogsPolicy)
  async execute(query: ListDeviceAuditLogsQuery) {
    const { deviceId, userId, userSearch, includeOtherActor, pageIndex, pageSize, sortBy, order } = query.payload;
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

    const term = userSearch?.trim();
    if (term) {
      const name = term
        .normalize("NFD")
        .replace(ignoredMarks, "")
        .replace(/[đĐ]/g, "d");
      // Escape LIKE wildcards; % and _ are literal characters here.
      const contains = (text: string) => "%" + text.replace(/[\\%_]/g, (character) => "\\" + character) + "%";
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
        id: schemas.deviceAuditLogs.id,
        deviceId: schemas.deviceAuditLogs.deviceId,
        userId: schemas.deviceAuditLogs.userId,
        event: schemas.deviceAuditLogs.event,
        performedBy: schemas.deviceAuditLogs.performedBy,
        user: { fullname: schemas.users.fullname, studentId: schemas.users.studentId },
        actor: { fullname: actor.fullname, studentId: actor.studentId },
        metadata: schemas.deviceAuditLogs.metadata,
        timestamp: schemas.deviceAuditLogs.timestamp,
        createdAt: schemas.deviceAuditLogs.createdAt,
        updatedAt: schemas.deviceAuditLogs.updatedAt
      })
      .from(schemas.deviceAuditLogs)
      .leftJoin(schemas.users, eq(schemas.users.id, schemas.deviceAuditLogs.userId))
      .leftJoin(actor, and(
        eq(actor.id, schemas.deviceAuditLogs.performedBy),
        includeOtherActor ? undefined : eq(actor.id, schemas.deviceAuditLogs.userId)
      ))
      .where(whereClause)
      .orderBy(sql`${sortColumn} ${orderFn}`, sql`${schemas.deviceAuditLogs.id} ${orderFn}`)
      .limit(pageSize)
      .offset(offset);

    const [countResult] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(schemas.deviceAuditLogs)
      .leftJoin(schemas.users, eq(schemas.users.id, schemas.deviceAuditLogs.userId))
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
        totalPages
      }
    };
  }
}
