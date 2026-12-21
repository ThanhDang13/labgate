import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { ListRoomAccessQuery } from "@labgate/api/modules/access-control/application/queries/list-room-access.query";
import { ListRoomAccessPolicy } from "@labgate/api/modules/access-control/application/policies/list-room-access.policy";

const grantor = alias(schemas.users, "room_access_grantor");

@QueryHandler(ListRoomAccessQuery)
export class ListRoomAccessHandler implements IQueryHandler<ListRoomAccessQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<ListRoomAccessQuery>(ListRoomAccessPolicy)
  async execute(query: ListRoomAccessQuery) {
    const { roomId } = query.payload;

    return this.db.select({
      id: schemas.roomAccess.id,
      userId: schemas.roomAccess.userId,
      roomId: schemas.roomAccess.roomId,
      grantedBy: schemas.roomAccess.grantedBy,
      expiresAt: schemas.roomAccess.expiresAt,
      createdAt: schemas.roomAccess.createdAt,
      grantee: { fullname: schemas.users.fullname, studentId: schemas.users.studentId },
      grantor: { fullname: grantor.fullname, studentId: grantor.studentId }
    })
      .from(schemas.roomAccess)
      .leftJoin(schemas.users, eq(schemas.users.id, schemas.roomAccess.userId))
      .leftJoin(grantor, eq(grantor.id, schemas.roomAccess.grantedBy))
      .where(eq(schemas.roomAccess.roomId, roomId));
  }
}
