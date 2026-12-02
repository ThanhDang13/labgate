import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq } from "drizzle-orm";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { ListRoomAccessQuery } from "@labgate/api/modules/access-control/application/queries/list-room-access.query";
import { ListRoomAccessPolicy } from "@labgate/api/modules/access-control/application/policies/list-room-access.policy";

@QueryHandler(ListRoomAccessQuery)
export class ListRoomAccessHandler implements IQueryHandler<ListRoomAccessQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<ListRoomAccessQuery>(ListRoomAccessPolicy)
  async execute(query: ListRoomAccessQuery) {
    const { roomId } = query.payload;

    const accessList = await this.db.query.roomAccess.findMany({
      where: eq(schemas.roomAccess.roomId, roomId)
    });

    return accessList.map((access) => ({
      id: access.id,
      userId: access.userId,
      roomId: access.roomId,
      grantedBy: access.grantedBy,
      expiresAt: access.expiresAt,
      createdAt: access.createdAt
    }));
  }
}
