import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import type { UserId$ } from "@labgate/shared";

export const UserResourceToken = resolver("user")
  .resource<{
    id: string;
    roles: string[];
  }>()
  .payload<{ userId: UserId$ }>();

@Injectable()
export class UserResourceResolver extends UserResourceToken.implement() {
  override readonly resolve: ResolveOf<typeof UserResourceToken> = async ({
    identity,
    payload
  }) => {
    const userId = payload.userId;

    if (!("id" in identity)) {
      return null;
    }

    return {
      id: userId,
      roles: "roles" in identity ? identity.roles : []
    };
  };
}
