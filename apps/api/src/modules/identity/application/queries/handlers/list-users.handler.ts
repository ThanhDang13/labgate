import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq, and, sql } from "drizzle-orm";

import { ListUsersQuery } from "@labgate/api/modules/identity/application/queries/list-users.query";
import { ListUsersPolicy } from "@labgate/api/modules/identity/application/policies/list-users.policy";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";

@QueryHandler(ListUsersQuery)
export class ListUsersHandler implements IQueryHandler<ListUsersQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<ListUsersQuery>(ListUsersPolicy)
  async execute(query: ListUsersQuery) {
    const { role, isActive, pageIndex, pageSize, sortBy, order } = query.payload;
    const offset = pageIndex * pageSize;
    const orderFn = order === "asc" ? sql`asc` : sql`desc`;

    const sortColumn =
      sortBy === "fullname"
        ? schemas.users.fullname
        : sortBy === "email"
          ? schemas.users.email
          : schemas.users.createdAt;

    const conditions = [];
    if (role !== undefined) {
      conditions.push(eq(schemas.users.role, role));
    }
    if (isActive !== undefined) {
      conditions.push(eq(schemas.users.isActive, isActive));
    }
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const users = await this.db
      .select({
        id: schemas.users.id,
        email: schemas.users.email,
        fullname: schemas.users.fullname,
        role: schemas.users.role,
        isActive: schemas.users.isActive,
        canRegisterDevice: schemas.users.canRegisterDevice,
        studentId: schemas.users.studentId,
        createdAt: schemas.users.createdAt,
        updatedAt: schemas.users.updatedAt
      })
      .from(schemas.users)
      .where(whereClause)
      .orderBy(sql`${sortColumn} ${orderFn}`)
      .limit(pageSize)
      .offset(offset);

    const [countResult] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(schemas.users)
      .where(whereClause);

    const totalCount = Number(countResult.count);
    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      data: users.map((user) => ({
        ...user,
        studentId: user.studentId ?? undefined
      })),
      meta: {
        pageIndex,
        pageSize,
        totalCount,
        totalPages
      }
    };
  }
}
