import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Transactional } from "@yasa/nest-drizzle";
import { Authorize } from "@yasa/nest-policy";

import { DeleteUserCommand } from "@labgate/api/modules/identity/application/commands/delete-user.command";
import { DeleteUserPolicy } from "@labgate/api/modules/identity/application/policies/delete-user.policy";
import { USER_REPOSITORY, type UserRepository } from "@labgate/api/modules/identity/application/ports";
import { USER_NOT_FOUND } from "@labgate/api/modules/identity/application/errors";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";

@CommandHandler(DeleteUserCommand)
export class DeleteUserHandler implements ICommandHandler<DeleteUserCommand> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository
  ) {}

  @Authorize<DeleteUserCommand>(DeleteUserPolicy)
  @Transactional(primaryDatabase)
  async execute(command: DeleteUserCommand) {
    const { userId } = command.payload;

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw USER_NOT_FOUND.create();
    }

    await this.userRepository.delete(userId);

    return {
      success: true,
      message: "User deleted successfully"
    };
  }
}
