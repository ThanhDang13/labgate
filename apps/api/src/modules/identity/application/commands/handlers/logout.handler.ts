import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { LogoutCommand } from "@labgate/api/modules/identity/application/commands";

import {
  REFRESH_TOKEN_REPOSITORY,
  type RefreshTokenRepository
} from "@labgate/api/modules/identity/application/ports";
import { TOKEN_HASHER, type TokenHasher } from "@labgate/api/modules/identity/domain/ports";
import { OpaqueToken } from "@labgate/api/modules/identity/domain/value-objects";

@CommandHandler(LogoutCommand)
export class LogoutHandler implements ICommandHandler<LogoutCommand> {
  constructor(
    @Inject(REFRESH_TOKEN_REPOSITORY) private readonly refreshTokens: RefreshTokenRepository,
    @Inject(TOKEN_HASHER) private readonly tokenHasher: TokenHasher
  ) {}

  async execute(command: LogoutCommand) {
    const { refreshToken: rawToken } = command.payload;

    // Use value object to hash the token
    const token = OpaqueToken.rehydrate(rawToken);
    const tokenHash = await token.hash(this.tokenHasher);

    // Revoke the token (idempotent - no error if token doesn't exist)
    await this.refreshTokens.revokeByTokenHash(tokenHash);

    return {
      success: true
    };
  }
}
