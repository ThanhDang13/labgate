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

    const readers = roomId
      ? await this.db.query.readers.findMany({
          where: eq(schemas.readers.roomId, roomId)
        })
      : await this.db.query.readers.findMany();

    return readers.map((reader) => ({
      id: reader.id,
      publicKey: reader.publicKey,
      roomId: reader.roomId,
      status: reader.status,
      description: reader.description,
      createdAt: reader.createdAt,
      updatedAt: reader.updatedAt
    }));
  }
}
