import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Injectable } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { eq } from "drizzle-orm";
import { GetRoomQuery } from "@labgate/api/modules/access-control/application/queries/get-room.query";
import { GetRoomPolicy } from "@labgate/api/modules/access-control/application/policies/get-room.policy";
import { ROOM_NOT_FOUND } from "@labgate/api/modules/access-control/application/errors";

@QueryHandler(GetRoomQuery)
@Injectable()
export class GetRoomHandler implements IQueryHandler<GetRoomQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<GetRoomQuery>(GetRoomPolicy)
  async execute(query: GetRoomQuery) {
    const { roomId } = query.payload;

    const room = await this.db.query.rooms.findFirst({
      where: eq(schemas.rooms.id, roomId)
    });

    if (!room) {
      throw ROOM_NOT_FOUND.create();
    }

    return {
      id: room.id,
      name: room.name,
      building: room.building,
      floor: room.floor,
      status: room.status,
      requiresExplicitAccess: room.requiresExplicitAccess,
      operatingHoursStart: room.operatingHoursStart,
      operatingHoursEnd: room.operatingHoursEnd,
      createdAt: room.createdAt,
      updatedAt: room.updatedAt
    };
  }
}
