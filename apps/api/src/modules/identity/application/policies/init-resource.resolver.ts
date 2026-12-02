import { Injectable, Inject } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import { USER_REPOSITORY, type UserRepository } from "@labgate/api/modules/identity/application/ports";
import type { InitSuperadminCommandPayload } from "@labgate/api/modules/identity/application/commands/init-superadmin.command";

export const InitResource = resolver("init")
  .resource<{
    isFirstUser: boolean;
  }>()
  .payload<InitSuperadminCommandPayload>();

@Injectable()
export class InitResourceResolver extends InitResource.implement() {
  constructor(@Inject(USER_REPOSITORY) private readonly users: UserRepository) {
    super();
  }

  override readonly resolve: ResolveOf<typeof InitResource> = async () => {
    const usersExist = await this.users.exists();
    return {
      isFirstUser: !usersExist
    };
  };
}
