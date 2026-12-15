import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { and, eq } from "drizzle-orm";
import type { GrantRoomAccessCommandPayload } from "@labgate/api/modules/access-control/application/commands/grant-room-access.command";

export const GrantRoomAccessResource = resolver("grant_room_access")
  .resource<{
    roomExists: boolean;
    roomManagerInstructorId: string | null;
  }>()
  .payload<GrantRoomAccessCommandPayload>();

@Injectable()
export class GrantRoomAccessResourceResolver extends GrantRoomAccessResource.implement() {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {
    super();
  }

  override readonly resolve: ResolveOf<typeof GrantRoomAccessResource> = async ({ payload, identity }) => {
    if (!("id" in identity)) return null;
    const { roomId } = payload;

    const room = await this.db.query.rooms.findFirst({
      where: eq(schemas.rooms.id, roomId)
    });

    if (!room) {
      return null;
    }

    const managerRecord = await this.db.query.roomManagers.findFirst({
      where: and(
        eq(schemas.roomManagers.roomId, roomId),
        eq(schemas.roomManagers.instructorId, identity.id)
      )
    });

    return {
      roomExists: true,
      roomManagerInstructorId: managerRecord?.instructorId ?? null
    };
  };
}
