import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq } from "drizzle-orm";

import { GetUserQuery } from "@labgate/api/modules/identity/application/queries/get-user.query";
import { GetUserPolicy } from "@labgate/api/modules/identity/application/policies/get-user.policy";
import { USER_NOT_FOUND } from "@labgate/api/modules/identity/application/errors";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";

@QueryHandler(GetUserQuery)
export class GetUserHandler implements IQueryHandler<GetUserQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<GetUserQuery>(GetUserPolicy)
  async execute(query: GetUserQuery) {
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
      isActive: user.isActive,
      canRegisterDevice: user.canRegisterDevice,
      studentId: user.studentId ?? undefined,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}
