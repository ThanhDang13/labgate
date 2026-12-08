import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Transactional } from "@yasa/nest-drizzle";

import { VerifyOtpAndResetPasswordCommand } from "@labgate/api/modules/identity/application/commands/verify-otp-reset-password.command";
import {
  USER_REPOSITORY,
  type UserRepository,
  PASSWORD_RESET_TOKEN_REPOSITORY,
  type PasswordResetTokenRepository,
  REFRESH_TOKEN_REPOSITORY,
  type RefreshTokenRepository
} from "@labgate/api/modules/identity/application/ports";
import { PASSWORD_HASHER, type PasswordHasher } from "@labgate/api/modules/identity/domain/ports";
import { Password, OtpCode } from "@labgate/api/modules/identity/domain/value-objects";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import {
  PASSWORD_RESET_TOKEN_NOT_FOUND,
  PASSWORD_RESET_TOKEN_EXPIRED,
  PASSWORD_RESET_TOKEN_ALREADY_USED,
  INVALID_OTP_CODE,
  MAX_OTP_ATTEMPTS_EXCEEDED
} from "@labgate/api/modules/identity/domain/errors";

@CommandHandler(VerifyOtpAndResetPasswordCommand)
export class VerifyOtpAndResetPasswordHandler
  implements ICommandHandler<VerifyOtpAndResetPasswordCommand>
{
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
    @Inject(PASSWORD_RESET_TOKEN_REPOSITORY)
    private readonly tokenRepository: PasswordResetTokenRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: RefreshTokenRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasher
  ) {}

  @Transactional(primaryDatabase)
  async execute(command: VerifyOtpAndResetPasswordCommand) {
    const { usernameOrEmail, otp, newPassword } = command.payload;

    const user = await this.userRepository.findByEmail(usernameOrEmail);

    if (!user) {
      throw PASSWORD_RESET_TOKEN_NOT_FOUND.create();
    }

    const token = await this.tokenRepository.findPendingByUserId(user.id);

    if (!token) {
      throw PASSWORD_RESET_TOKEN_NOT_FOUND.create();
    }

    if (token.isExpired()) {
      token.markAsExpired();
      await this.tokenRepository.save(token);
      throw PASSWORD_RESET_TOKEN_EXPIRED.create();
    }

    if (!token.isPending()) {
      throw PASSWORD_RESET_TOKEN_ALREADY_USED.create();
    }

    if (!token.isValid()) {
      throw MAX_OTP_ATTEMPTS_EXCEEDED.create();
    }

    const otpCode = OtpCode.rehydrate(otp);

    if (token.code.toString() !== otpCode.toString()) {
      token.incrementAttempt();
      await this.tokenRepository.save(token);

      if (!token.isValid()) {
        throw MAX_OTP_ATTEMPTS_EXCEEDED.create();
      }

      throw INVALID_OTP_CODE.create();
    }

    const hashedPassword = await Password.create(newPassword, this.passwordHasher);
    user.changePassword(hashedPassword);

    token.markAsUsed();

    await this.tokenRepository.save(token);
    await this.userRepository.save(user);

    await this.refreshTokenRepository.revokeByUserId(user.id.toString());

    return {
      message: "Password has been reset successfully. Please login with your new password."
    };
  }
}
