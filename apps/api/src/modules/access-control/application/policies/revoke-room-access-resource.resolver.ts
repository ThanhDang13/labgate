import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { and, eq } from "drizzle-orm";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import type { RevokeRoomAccessCommandPayload } from "@labgate/api/modules/access-control/application/commands/revoke-room-access.command";

export const RevokeRoomAccessResource = resolver("revokeroomaccess")
  .resource<{
    roomManagerInstructorId: string | null;
  }>()
  .payload<RevokeRoomAccessCommandPayload>();

@Injectable()
export class RevokeRoomAccessResourceResolver extends RevokeRoomAccessResource.implement() {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {
    super();
  }

  override readonly resolve: ResolveOf<typeof RevokeRoomAccessResource> = async ({ payload, identity }) => {
    if (!("id" in identity)) return null;
    const roomAccess = await this.db.query.roomAccess.findFirst({
      where: eq(schemas.roomAccess.id, payload.roomAccessId),
      columns: {
        roomId: true
      }
    });

    if (!roomAccess) {
      return null;
    }

    const roomManager = await this.db.query.roomManagers.findFirst({
      where: and(
        eq(schemas.roomManagers.roomId, roomAccess.roomId),
        eq(schemas.roomManagers.instructorId, identity.id)
      ),
      columns: {
        instructorId: true
      }
    });

    return {
      roomManagerInstructorId: roomManager?.instructorId ?? null
    };
  };
}
