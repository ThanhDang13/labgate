import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq } from "drizzle-orm";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { ListRoomManagersQuery } from "@labgate/api/modules/access-control/application/queries/list-room-managers.query";
import { ListRoomManagersPolicy } from "@labgate/api/modules/access-control/application/policies/list-room-managers.policy";

@QueryHandler(ListRoomManagersQuery)
export class ListRoomManagersHandler implements IQueryHandler<ListRoomManagersQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<ListRoomManagersQuery>(ListRoomManagersPolicy)
  async execute(query: ListRoomManagersQuery) {
    const { roomId } = query.payload;

    const managers = await this.db.query.roomManagers.findMany({
      where: eq(schemas.roomManagers.roomId, roomId)
    });

    return managers.map((manager) => ({
      id: manager.id,
      instructorId: manager.instructorId,
      roomId: manager.roomId,
      assignedBy: manager.assignedBy,
      createdAt: manager.createdAt
    }));
  }
}
