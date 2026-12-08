import { Injectable, Inject } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq } from "drizzle-orm";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { CHALLENGE_STATUS } from "@labgate/shared";
import type { RegisterDeviceCommandPayload } from "@labgate/api/modules/access-control/application/commands/register-device.command";

export const RegisterDeviceResource = resolver("register_device")
  .resource<{
    challengeUserId: string;
    challengeStatus: string;
    challengeExpiresAt: Date;
    canRegisterDevice: boolean;
  }>()
  .payload<RegisterDeviceCommandPayload>();

@Injectable()
export class RegisterDeviceResourceResolver extends RegisterDeviceResource.implement() {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {
    super();
  }

  override readonly resolve: ResolveOf<typeof RegisterDeviceResource> = async ({ payload }) => {
    const challenge = await this.db.query.deviceChallenges.findFirst({
      where: eq(schemas.deviceChallenges.id, payload.challengeId),
      columns: {
        userId: true,
        status: true,
        expiresAt: true
      }
    });

    if (!challenge) {
      return null;
    }

    const user = await this.db.query.users.findFirst({
      where: eq(schemas.users.id, challenge.userId),
      columns: {
        canRegisterDevice: true
      }
    });

    if (!user) {
      return null;
    }

    return {
      challengeUserId: challenge.userId,
      challengeStatus: challenge.status,
      challengeExpiresAt: new Date(challenge.expiresAt),
      canRegisterDevice: user.canRegisterDevice
    };
  };
}
