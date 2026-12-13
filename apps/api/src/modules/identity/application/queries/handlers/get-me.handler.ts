import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq } from "drizzle-orm";

import { GetMeQuery } from "@labgate/api/modules/identity/application/queries/get-me.query";
import { GetMePolicy } from "@labgate/api/modules/identity/application/policies/get-me.policy";
import { USER_NOT_FOUND } from "@labgate/api/modules/identity/application/errors";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";

@QueryHandler(GetMeQuery)
export class GetMeHandler implements IQueryHandler<GetMeQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<GetMeQuery>(GetMePolicy)
  async execute(query: GetMeQuery) {
    const { userId } = query.payload;

    const user = await this.db.query.users.findFirst({
      where: eq(schemas.users.id, userId)
    });

    if (!user) {
      throw USER_NOT_FOUND.create();
    }

    return {
      id: user.id,
      email: user.email,
      fullname: user.fullname,
      role: user.role,
      studentId: user.studentId ?? undefined
    };
  }
}
