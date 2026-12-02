import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq } from "drizzle-orm";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import type { RevokeDeviceCommandPayload } from "@labgate/api/modules/access-control/application/commands/revoke-device.command";

export const RevokeDeviceResource = resolver("revoke_device")
  .resource<{
    deviceUserId: string;
  }>()
  .payload<RevokeDeviceCommandPayload>();

@Injectable()
export class RevokeDeviceResourceResolver extends RevokeDeviceResource.implement() {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {
    super();
  }

  override readonly resolve: ResolveOf<typeof RevokeDeviceResource> = async ({ payload }) => {
    const device = await this.db.query.devices.findFirst({
      where: eq(schemas.devices.id, payload.deviceId),
      columns: {
        userId: true
      }
    });

    if (!device) {
      return null;
    }

    return {
      deviceUserId: device.userId
    };
  };
}
