import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq, and } from "drizzle-orm";

import { ListUsersQuery } from "@labgate/api/modules/identity/application/queries/list-users.query";
import { ListUsersPolicy } from "@labgate/api/modules/identity/application/policies/list-users.policy";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";

@QueryHandler(ListUsersQuery)
export class ListUsersHandler implements IQueryHandler<ListUsersQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<ListUsersQuery>(ListUsersPolicy)
  async execute(query: ListUsersQuery) {
    const { role, isActive } = query.payload;

    const conditions = [];
    if (role !== undefined) {
      conditions.push(eq(schemas.users.role, role));
    }
    if (isActive !== undefined) {
      conditions.push(eq(schemas.users.isActive, isActive));
    }

    const users = await this.db.query.users.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: (users, { desc }) => [desc(users.createdAt)]
    });

    return {
      users: users.map((user) => ({
        id: user.id,
        email: user.email,
        fullname: user.fullname,
        role: user.role,
        isActive: user.isActive,
        studentId: user.studentId ?? undefined,
        createdAt: user.createdAt
      }))
    };
  }
}
