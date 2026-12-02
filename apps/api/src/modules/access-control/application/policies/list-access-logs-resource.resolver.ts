import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq } from "drizzle-orm";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import type { ListAccessLogsQueryPayload } from "@labgate/api/modules/access-control/application/queries/list-access-logs.query";

export const ListAccessLogsResource = resolver("listaccesslogs")
  .resource<{
    managedRoomIds: string[];
    requestedRoomId: string | null;
  }>()
  .payload<ListAccessLogsQueryPayload>();

@Injectable()
export class ListAccessLogsResourceResolver extends ListAccessLogsResource.implement() {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {
    super();
  }

  override readonly resolve: ResolveOf<typeof ListAccessLogsResource> = async ({ identity, payload }) => {
    if (!identity || typeof identity !== "object" || !("id" in identity)) {
      return null;
    }

    const userId = identity.id as string;

    const managedRooms = await this.db.query.roomManagers.findMany({
      where: eq(schemas.roomManagers.instructorId, userId),
      columns: {
        roomId: true
      }
    });

    return {
      managedRoomIds: managedRooms.map((rm) => rm.roomId),
      requestedRoomId: payload.roomId ?? null
    };
  };
}
