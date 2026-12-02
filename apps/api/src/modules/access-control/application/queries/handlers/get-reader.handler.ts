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
import { GetReaderQuery } from "@labgate/api/modules/access-control/application/queries/get-reader.query";
import { GetReaderPolicy } from "@labgate/api/modules/access-control/application/policies/get-reader.policy";
import { READER_NOT_FOUND } from "@labgate/api/modules/access-control/application/errors";

@QueryHandler(GetReaderQuery)
@Injectable()
export class GetReaderHandler implements IQueryHandler<GetReaderQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<GetReaderQuery>(GetReaderPolicy)
  async execute(query: GetReaderQuery) {
    const { publicKey } = query.payload;

    const reader = await this.db.query.readers.findFirst({
      where: eq(schemas.readers.publicKey, publicKey)
    });

    if (!reader) {
      throw READER_NOT_FOUND.create();
    }

    return {
      id: reader.id,
      publicKey: reader.publicKey,
      roomId: reader.roomId,
      status: reader.status,
      description: reader.description,
      metadata: reader.metadata as Record<string, unknown> | null,
      createdAt: reader.createdAt,
      updatedAt: reader.updatedAt
    };
  }
}
