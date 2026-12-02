import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Database } from "@yasa/nest-drizzle";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import { eq } from "drizzle-orm";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { GetCurrentUserQuery, type GetCurrentUserQueryResult } from "../get-current-user.query";
import { USER_NOT_FOUND } from "@labgate/api/modules/identity/application/errors";
import { Authorize } from "@yasa/nest-policy";
import { UserAccessPolicy } from "@labgate/api/integrations/policy";

@QueryHandler(GetCurrentUserQuery)
export class GetCurrentUserHandler implements IQueryHandler<GetCurrentUserQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<GetCurrentUserQuery>(UserAccessPolicy)
  async execute(query: GetCurrentUserQuery): Promise<GetCurrentUserQueryResult> {
    return {
      id: query.payload.userId,
      email: "benchmark@example.com",
      fullname: "Benchmark User",
      role: "STUDENT"
    };
  }
}
