import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Transactional } from "@yasa/nest-drizzle";
import { Authorize } from "@yasa/nest-policy";

import { UpdateUserCommand } from "@labgate/api/modules/identity/application/commands/update-user.command";
import { UpdateUserPolicy } from "@labgate/api/modules/identity/application/policies/update-user.policy";
import { USER_REPOSITORY, type UserRepository } from "@labgate/api/modules/identity/application/ports";
import { USER_NOT_FOUND } from "@labgate/api/modules/identity/application/errors";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";

@CommandHandler(UpdateUserCommand)
export class UpdateUserHandler implements ICommandHandler<UpdateUserCommand> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository
  ) {}

  @Authorize<UpdateUserCommand>(UpdateUserPolicy)
  @Transactional(primaryDatabase)
  async execute(command: UpdateUserCommand) {
    const { userId, fullname, role, isActive, canRegisterDevice } = command.payload;

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw USER_NOT_FOUND.create();
    }

    if (fullname !== undefined) {
      user.updateProfile(fullname);
    }

    if (role !== undefined) {
      user.updateRole(role);
    }

    if (isActive !== undefined) {
      if (isActive) {
        user.activate();
      } else {
        user.deactivate();
      }
    }

    if (canRegisterDevice !== undefined) {
      if (canRegisterDevice) {
        user.allowDeviceRegistration();
      } else {
        user.blockDeviceRegistration();
      }
    }

    await this.userRepository.save(user);

    return {
      id: user.id.toString(),
      email: user.email.toString(),
      fullname: user.fullname,
      role: user.role,
      isActive: user.isActive,
      canRegisterDevice: user.canRegisterDevice,
      updatedAt: user.updatedAt.toISOString()
    };
  }
}
