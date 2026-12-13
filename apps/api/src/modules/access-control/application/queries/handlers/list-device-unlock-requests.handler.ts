import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq, and, sql } from "drizzle-orm";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { ListDeviceUnlockRequestsQuery } from "@labgate/api/modules/access-control/application/queries/list-device-unlock-requests.query";
import { ListDeviceUnlockRequestsPolicy } from "@labgate/api/modules/access-control/application/policies/list-device-unlock-requests.policy";

@QueryHandler(ListDeviceUnlockRequestsQuery)
export class ListDeviceUnlockRequestsHandler
  implements IQueryHandler<ListDeviceUnlockRequestsQuery>
{
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<ListDeviceUnlockRequestsQuery>(ListDeviceUnlockRequestsPolicy)
  async execute(query: ListDeviceUnlockRequestsQuery) {
    const { status, pageIndex, pageSize, order } = query.payload;
    const offset = pageIndex * pageSize;
    const orderFn = order === "asc" ? sql`asc` : sql`desc`;

    const whereClause = status
      ? eq(schemas.deviceUnlockRequests.status, status)
      : undefined;

    const requests = await this.db
      .select({
        id: schemas.deviceUnlockRequests.id,
        userId: schemas.deviceUnlockRequests.userId,
        userEmail: schemas.users.email,
        userFullname: schemas.users.fullname,
        status: schemas.deviceUnlockRequests.status,
        reason: schemas.deviceUnlockRequests.reason,
        requestedAt: schemas.deviceUnlockRequests.requestedAt,
        resolvedAt: schemas.deviceUnlockRequests.resolvedAt,
        resolvedBy: schemas.deviceUnlockRequests.resolvedBy
      })
      .from(schemas.deviceUnlockRequests)
      .innerJoin(schemas.users, eq(schemas.users.id, schemas.deviceUnlockRequests.userId))
      .where(whereClause)
      .orderBy(sql`${schemas.deviceUnlockRequests.requestedAt} ${orderFn}`)
      .limit(pageSize)
      .offset(offset);

    const [countResult] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(schemas.deviceUnlockRequests)
      .where(whereClause);

    const totalCount = Number(countResult.count);
    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      data: requests,
      meta: {
        pageIndex,
        pageSize,
        totalCount,
        totalPages
      }
    };
  }
}
