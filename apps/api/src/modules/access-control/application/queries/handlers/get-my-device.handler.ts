import { createHash } from "node:crypto";
import { Injectable } from "@nestjs/common";
import { QueryHandler, type IQueryHandler } from "@nestjs/cqrs";
import { and, desc, eq } from "drizzle-orm";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { DEVICE_STATUS } from "@labgate/shared";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import { GetMyDeviceQuery } from "@labgate/api/modules/access-control/application/queries/get-my-device.query";
import { GetMyDevicePolicy } from "@labgate/api/modules/access-control/application/policies/get-my-device.policy";

@QueryHandler(GetMyDeviceQuery)
@Injectable()
export class GetMyDeviceHandler implements IQueryHandler<GetMyDeviceQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<GetMyDeviceQuery>(GetMyDevicePolicy)
  async execute({ payload: { userId } }: GetMyDeviceQuery) {
    const [device] = await this.db
      .select({ id: schemas.devices.id, publicKey: schemas.devices.publicKey })
      .from(schemas.devices)
      .innerJoin(schemas.users, eq(schemas.users.id, schemas.devices.userId))
      .where(and(
        eq(schemas.devices.userId, userId),
        eq(schemas.users.isActive, true),
        eq(schemas.devices.status, DEVICE_STATUS.ACTIVE)
      ))
      .orderBy(desc(schemas.devices.registeredAt), desc(schemas.devices.id))
      .limit(1);

    return {
      userId,
      device: device ? {
        deviceId: device.id,
        keyFingerprint: createHash("sha256").update(Buffer.from(device.publicKey, "base64")).digest("hex")
      } : null
    };
  }
}
