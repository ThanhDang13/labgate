import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { and, eq } from "drizzle-orm";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import type { LookupRoomAccessCandidatesQueryPayload } from "@labgate/api/modules/access-control/application/queries/lookup-room-access-candidates.query";

export const LookupRoomAccessCandidatesResource = resolver("lookup_room_access_candidates")
  .resource<{
    roomManagerInstructorId: string | null;
  }>()
  .payload<LookupRoomAccessCandidatesQueryPayload>();

@Injectable()
export class LookupRoomAccessCandidatesResourceResolver extends LookupRoomAccessCandidatesResource.implement() {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {
    super();
  }

  override readonly resolve: ResolveOf<typeof LookupRoomAccessCandidatesResource> = async ({
    payload,
    identity
  }) => {
    if (!("id" in identity)) return null;

    const roomManager = await this.db.query.roomManagers.findFirst({
      where: and(
        eq(schemas.roomManagers.roomId, payload.roomId),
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
