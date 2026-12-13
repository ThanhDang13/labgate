import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq } from "drizzle-orm";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import type { CreateChallengeCommandPayload } from "@labgate/api/modules/access-control/application/commands/create-challenge.command";

export const CreateChallengeResource = resolver("create_challenge")
  .resource<{
    canRegisterDevice: boolean;
  }>()
  .payload<CreateChallengeCommandPayload>();

@Injectable()
export class CreateChallengeResourceResolver extends CreateChallengeResource.implement() {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {
    super();
  }

  override readonly resolve: ResolveOf<typeof CreateChallengeResource> = async ({ payload }) => {
    const user = await this.db.query.users.findFirst({
      where: eq(schemas.users.id, payload.userId),
      columns: {
        canRegisterDevice: true
      }
    });

    if (!user) {
      return null;
    }

    return {
      canRegisterDevice: user.canRegisterDevice
    };
  };
}
