import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Transactional } from "@yasa/nest-drizzle";
import { Authorize } from "@yasa/nest-policy";

import { ChangePasswordCommand } from "@labgate/api/modules/identity/application/commands/change-password.command";
import { ChangePasswordPolicy } from "@labgate/api/modules/identity/application/policies/change-password.policy";
import { USER_REPOSITORY, type UserRepository } from "@labgate/api/modules/identity/application/ports";
import { PASSWORD_HASHER, type PasswordHasher } from "@labgate/api/modules/identity/domain/ports";
import { Password } from "@labgate/api/modules/identity/domain/value-objects";
import { USER_NOT_FOUND } from "@labgate/api/modules/identity/application/errors";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";

@CommandHandler(ChangePasswordCommand)
export class ChangePasswordHandler implements ICommandHandler<ChangePasswordCommand> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasher
  ) {}

  @Authorize<ChangePasswordCommand>(ChangePasswordPolicy)
  @Transactional(primaryDatabase)
  async execute(command: ChangePasswordCommand) {
    const { userId, newPassword } = command.payload;

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw USER_NOT_FOUND.create();
    }

    const passwordVo = await Password.create(newPassword, this.hasher);
    user.password = passwordVo;

    await this.userRepository.save(user);

    return {
      success: true,
      message: "Password changed successfully"
    };
  }
}
