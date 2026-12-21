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
import { ListReadersQuery } from "@labgate/api/modules/access-control/application/queries/list-readers.query";
import { ListReadersPolicy } from "@labgate/api/modules/access-control/application/policies/list-readers.policy";

@QueryHandler(ListReadersQuery)
@Injectable()
export class ListReadersHandler implements IQueryHandler<ListReadersQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<ListReadersQuery>(ListReadersPolicy)
  async execute(query: ListReadersQuery) {
    const { roomId } = query.payload;

    return this.db.select({
      id: schemas.readers.id,
      publicKey: schemas.readers.publicKey,
      roomId: schemas.readers.roomId,
      room: { name: schemas.rooms.name, building: schemas.rooms.building, floor: schemas.rooms.floor },
      status: schemas.readers.status,
      description: schemas.readers.description,
      createdAt: schemas.readers.createdAt,
      updatedAt: schemas.readers.updatedAt
    })
      .from(schemas.readers)
      .leftJoin(schemas.rooms, eq(schemas.rooms.id, schemas.readers.roomId))
      .where(roomId ? eq(schemas.readers.roomId, roomId) : undefined);
  }
}
