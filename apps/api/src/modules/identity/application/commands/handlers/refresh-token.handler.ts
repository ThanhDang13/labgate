import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { RefreshTokenCommand } from "@labgate/api/modules/identity/application/commands";

import { TOKEN_SERVICE, type TokenService } from "@yasa/nest-jwt";
import {
  USER_REPOSITORY,
  REFRESH_TOKEN_REPOSITORY,
  type UserRepository,
  type RefreshTokenRepository
} from "@labgate/api/modules/identity/application/ports";
import { TOKEN_HASHER, type TokenHasher } from "@labgate/api/modules/identity/domain/ports";
import { INVALID_CREDENTIALS } from "@labgate/api/modules/identity/application/errors";
import { RefreshToken } from "@labgate/api/modules/identity/domain/entities";
import { OpaqueToken } from "@labgate/api/modules/identity/domain/value-objects";
import { Config } from "@yasa/nest-config";
import { authConfig, type AuthConfig } from "@labgate/api/integrations/config";

@CommandHandler(RefreshTokenCommand)
export class RefreshTokenHandler implements ICommandHandler<RefreshTokenCommand> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY) private readonly refreshTokens: RefreshTokenRepository,
    @Inject(TOKEN_SERVICE) private readonly tokens: TokenService,
    @Inject(TOKEN_HASHER) private readonly tokenHasher: TokenHasher,
    @Config(authConfig) private readonly auth: AuthConfig
  ) {}

  async execute(command: RefreshTokenCommand) {
    const { refreshToken: rawToken } = command.payload;

    // Use value object to hash the token
    const token = OpaqueToken.rehydrate(rawToken);
    const tokenHash = await token.hash(this.tokenHasher);

    const storedToken = await this.refreshTokens.findByTokenHash(tokenHash);

    if (!storedToken) {
      throw INVALID_CREDENTIALS.create();
    }

    if (!storedToken.isValid()) {
      throw INVALID_CREDENTIALS.create();
    }

    const user = await this.users.findById(storedToken.userId.toString());

    if (!user || !user.isActive) {
      throw INVALID_CREDENTIALS.create();
    }

    // Generate new access token
    const accessToken = await this.tokens.sign({
      id: user.id.toString(),
      roles: [user.role]
    });

    // Generate new refresh token with configured expiry (token rotation)
    const newRefreshToken = RefreshToken.create({
      userId: user.id,
      expiresInDays: this.auth.refreshTokenExpiresInDays
    });

    // Revoke old token and save new one
    storedToken.revoke();
    await this.refreshTokens.save(storedToken);
    await this.refreshTokens.save(newRefreshToken);

    return {
      accessToken,
      refreshToken: newRefreshToken.token.toString()
    };
  }
}
