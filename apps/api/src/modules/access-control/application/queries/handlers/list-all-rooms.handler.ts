import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Injectable } from "@nestjs/common";
import { Database } from "@yasa/nest-drizzle";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { eq, sql } from "drizzle-orm";
import { ListAllRoomsQuery } from "@labgate/api/modules/access-control/application/queries/list-all-rooms.query";
import type { RoomStatus } from "@labgate/shared";

@QueryHandler(ListAllRoomsQuery)
@Injectable()
export class ListAllRoomsHandler implements IQueryHandler<ListAllRoomsQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  async execute(query: ListAllRoomsQuery) {
    const { pageIndex, pageSize, sortBy, order, status } = query.payload;
    const offset = pageIndex * pageSize;

    const sortColumn =
      sortBy === "name"
        ? schemas.rooms.name
        : sortBy === "building"
          ? schemas.rooms.building
          : schemas.rooms.createdAt;

    const orderFn = order === "asc" ? sql`asc` : sql`desc`;

    const whereCondition = status ? eq(schemas.rooms.status, status as RoomStatus) : undefined;

    const rooms = await this.db
      .select({
        id: schemas.rooms.id,
        name: schemas.rooms.name,
        building: schemas.rooms.building,
        floor: schemas.rooms.floor,
        status: schemas.rooms.status,
        requiresExplicitAccess: schemas.rooms.requiresExplicitAccess,
        operatingHoursStart: schemas.rooms.operatingHoursStart,
        operatingHoursEnd: schemas.rooms.operatingHoursEnd,
        createdAt: schemas.rooms.createdAt,
        updatedAt: schemas.rooms.updatedAt
      })
      .from(schemas.rooms)
      .where(whereCondition)
      .orderBy(sql`${sortColumn} ${orderFn}`)
      .limit(pageSize)
      .offset(offset);

    const [countResult] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(schemas.rooms)
      .where(whereCondition);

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
