import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Injectable } from "@nestjs/common";
import { Database } from "@yasa/nest-drizzle";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { eq, and, inArray, or, sql } from "drizzle-orm";
import { ListRoomsQuery } from "@labgate/api/modules/access-control/application/queries/list-rooms.query";
import { ROOM_STATUS, ROLES } from "@labgate/shared";

@QueryHandler(ListRoomsQuery)
@Injectable()
export class ListRoomsHandler implements IQueryHandler<ListRoomsQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  async execute(query: ListRoomsQuery) {
    const { pageIndex, pageSize, sortBy, order, userId, userRoles } = query.payload;
    const offset = pageIndex * pageSize;

    const sortColumn =
      sortBy === "name"
        ? schemas.rooms.name
        : sortBy === "building"
          ? schemas.rooms.building
          : schemas.rooms.createdAt;

    const orderFn = order === "asc" ? sql`asc` : sql`desc`;

    const roomAccessSubquery = this.db
      .select({ roomId: schemas.roomAccess.roomId })
      .from(schemas.roomAccess)
      .where(
        and(
          eq(schemas.roomAccess.userId, userId),
          or(
            sql`${schemas.roomAccess.expiresAt} IS NULL`,
            // expires_at is ISO-8601 text (toISOString) - cast before comparing with NOW()
            sql`(${schemas.roomAccess.expiresAt})::timestamptz > NOW()`
          )
        )
      );

    const managedRoomIds = userRoles.includes(ROLES.INSTRUCTOR)
      ? this.db
          .select({ roomId: schemas.roomManagers.roomId })
          .from(schemas.roomManagers)
          .where(eq(schemas.roomManagers.instructorId, userId))
      : undefined;

    const managedByMe = managedRoomIds ? inArray(schemas.rooms.id, managedRoomIds) : undefined;

    const accessibleRoom = or(
      and(
        eq(schemas.rooms.status, ROOM_STATUS.ACTIVE),
        or(
          eq(schemas.rooms.requiresExplicitAccess, false),
          inArray(schemas.rooms.id, roomAccessSubquery)
        )
      ),
      // Management assignments stay visible regardless of room status.
      managedByMe
    );

    const rooms = await this.db
      .select({
        id: schemas.rooms.id,
        name: schemas.rooms.name,
        building: schemas.rooms.building,
        floor: schemas.rooms.floor,
        status: schemas.rooms.status,
        managedByMe: managedByMe ? sql<boolean>`${managedByMe}` : sql<boolean>`false`,
        requiresExplicitAccess: schemas.rooms.requiresExplicitAccess,
        operatingHoursStart: schemas.rooms.operatingHoursStart,
        operatingHoursEnd: schemas.rooms.operatingHoursEnd
      })
      .from(schemas.rooms)
      .where(accessibleRoom)
      .orderBy(sql`${sortColumn} ${orderFn}`)
      .limit(pageSize)
      .offset(offset);

    const [countResult] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(schemas.rooms)
      .where(accessibleRoom);

    const totalCount = Number(countResult.count);
    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      data: rooms,
      meta: {
        pageIndex,
        pageSize,
        totalCount,
        totalPages
      }
    };
  }
}
