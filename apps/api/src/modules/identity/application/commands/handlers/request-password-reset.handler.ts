import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Transactional } from "@yasa/nest-drizzle";

import { RequestPasswordResetCommand } from "@labgate/api/modules/identity/application/commands/request-password-reset.command";
import {
  USER_REPOSITORY,
  type UserRepository,
  PASSWORD_RESET_TOKEN_REPOSITORY,
  type PasswordResetTokenRepository
} from "@labgate/api/modules/identity/application/ports";
import { EMAIL_SENDER, type EmailSender } from "@labgate/api/modules/identity/domain/ports";
import { PasswordResetToken } from "@labgate/api/modules/identity/domain/entities";
import { UserId } from "@labgate/api/modules/identity/domain/value-objects";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";

@CommandHandler(RequestPasswordResetCommand)
export class RequestPasswordResetHandler
  implements ICommandHandler<RequestPasswordResetCommand>
{
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
    @Inject(PASSWORD_RESET_TOKEN_REPOSITORY)
    private readonly tokenRepository: PasswordResetTokenRepository,
    @Inject(EMAIL_SENDER)
    private readonly emailSender: EmailSender
  ) {}

  @Transactional(primaryDatabase)
  async execute(command: RequestPasswordResetCommand) {
    const { usernameOrEmail } = command.payload;

    const user = await this.userRepository.findByEmail(usernameOrEmail);

    if (!user) {
      return {
        message: "If the user exists, an OTP code has been sent"
      };
    }

    await this.tokenRepository.invalidatePendingTokensByUserId(user.id);

    const token = PasswordResetToken.create({
      userId: user.id,
      validityMinutes: 10
    });

    await this.tokenRepository.save(token);

    await this.emailSender.sendPasswordResetOtp(user.email, token.code);

    return {
      message: "If the user exists, an OTP code has been sent"
    };
  }
}
