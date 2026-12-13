import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq, desc } from "drizzle-orm";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { GetMyDeviceUnlockRequestQuery } from "@labgate/api/modules/access-control/application/queries/get-my-device-unlock-request.query";
import { GetMyDeviceUnlockRequestPolicy } from "@labgate/api/modules/access-control/application/policies/get-my-device-unlock-request.policy";
import { DEVICE_UNLOCK_REQUEST_NOT_FOUND } from "@labgate/api/modules/access-control/application/errors";

@QueryHandler(GetMyDeviceUnlockRequestQuery)
export class GetMyDeviceUnlockRequestHandler
  implements IQueryHandler<GetMyDeviceUnlockRequestQuery>
{
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<GetMyDeviceUnlockRequestQuery>(GetMyDeviceUnlockRequestPolicy)
  async execute(query: GetMyDeviceUnlockRequestQuery) {
    // userId always comes from the JWT
    const { userId } = query.payload;

    const [row] = await this.db
      .select({
        id: schemas.deviceUnlockRequests.id,
        status: schemas.deviceUnlockRequests.status,
        requestedAt: schemas.deviceUnlockRequests.requestedAt,
        resolvedAt: schemas.deviceUnlockRequests.resolvedAt
      })
      .from(schemas.deviceUnlockRequests)
      .where(eq(schemas.deviceUnlockRequests.userId, userId))
      .orderBy(desc(schemas.deviceUnlockRequests.requestedAt))
      .limit(1);

    if (!row) {
      throw DEVICE_UNLOCK_REQUEST_NOT_FOUND.create();
    }

    return {
      requestId: row.id,
      status: row.status,
      requestedAt: row.requestedAt,
      resolvedAt: row.resolvedAt
    };
  }
}
