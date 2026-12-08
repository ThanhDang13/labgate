import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Transactional } from "@yasa/nest-drizzle";
import { Authorize } from "@yasa/nest-policy";

import { CreateUserCommand } from "@labgate/api/modules/identity/application/commands/create-user.command";
import { CreateUserPolicy } from "@labgate/api/modules/identity/application/policies/create-user.policy";
import { USER_REPOSITORY, type UserRepository } from "@labgate/api/modules/identity/application/ports";
import { PASSWORD_HASHER, type PasswordHasher } from "@labgate/api/modules/identity/domain/ports";
import { User } from "@labgate/api/modules/identity/domain/entities";
import { Email, Password } from "@labgate/api/modules/identity/domain/value-objects";
import { USER_ALREADY_EXISTS } from "@labgate/api/modules/identity/application/errors";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasher
  ) {}

  @Authorize<CreateUserCommand>(CreateUserPolicy)
  @Transactional(primaryDatabase)
  async execute(command: CreateUserCommand) {
    const { email, fullname, password, role, studentId, isActive, canRegisterDevice } = command.payload;

    const emailExists = await this.userRepository.existsByEmail(email);
    if (emailExists) {
      throw USER_ALREADY_EXISTS.create();
    }

    const emailVo = Email.rehydrate(email);
    const passwordVo = await Password.create(password, this.hasher);

    const user = User.create({
      email: emailVo,
      fullname,
      password: passwordVo,
      role,
      studentId
    });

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
      studentId: user.studentId,
      createdAt: user.createdAt.toISOString()
    };
  }
}
