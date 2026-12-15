import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { eq, and } from "drizzle-orm";
import type { GetRoomQueryPayload } from "@labgate/api/modules/access-control/application/queries/get-room.query";
import type { RoomStatus } from "@labgate/shared";

export const GetRoomResource = resolver("get_room")
  .resource<{
    roomStatus: RoomStatus | null;
    roomManagerInstructorId: string | null;
    explicitAccessUserId: string | null;
    explicitAccessExpiresAt: string | null;
    requiresExplicitAccess: boolean | null;
  }>()
  .payload<GetRoomQueryPayload>();

@Injectable()
export class GetRoomResourceResolver extends GetRoomResource.implement() {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {
    super();
  }

  override readonly resolve: ResolveOf<typeof GetRoomResource> = async ({ payload }) => {
    const { roomId, userId } = payload;

    const room = await this.db.query.rooms.findFirst({
      where: eq(schemas.rooms.id, roomId)
    });

    if (!room) {
      return null;
    }

    const managerRecord = await this.db.query.roomManagers.findFirst({
      where: and(
        eq(schemas.roomManagers.roomId, roomId),
        eq(schemas.roomManagers.instructorId, userId)
      )
    });

    const explicitAccess = await this.db.query.roomAccess.findFirst({
      where: and(
        eq(schemas.roomAccess.userId, userId),
        eq(schemas.roomAccess.roomId, roomId)
      )
    });

    return {
      roomStatus: room.status,
      roomManagerInstructorId: managerRecord?.instructorId ?? null,
      explicitAccessUserId: explicitAccess?.userId ?? null,
      explicitAccessExpiresAt: explicitAccess?.expiresAt ?? null,
      requiresExplicitAccess: room.requiresExplicitAccess
    };
  };
}
