import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import type { GetCurrentUserQueryPayload } from "@labgate/api/modules/identity/application/queries/get-current-user.query";

export const UserResourceToken = resolver("user")
  .resource<{
    id: string;
    email: string;
    fullname: string;
    avatar?: string;
    bio?: string;
    role: string;
  }>()
  .payload<GetCurrentUserQueryPayload>();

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
      email: "",
      fullname: "",
      role: "roles" in identity ? identity.roles[0] : ""
    };
  };
}
