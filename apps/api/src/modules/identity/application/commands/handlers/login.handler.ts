import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { LoginCommand } from "@labgate/api/modules/identity/application/commands";

import { TOKEN_SERVICE, type TokenService } from "@yasa/nest-jwt";
import {
  USER_REPOSITORY,
  REFRESH_TOKEN_REPOSITORY,
  type UserRepository,
  type RefreshTokenRepository
} from "@labgate/api/modules/identity/application/ports";
import { INVALID_CREDENTIALS } from "@labgate/api/modules/identity/application/errors";
import { PASSWORD_HASHER, type PasswordHasher } from "@labgate/api/modules/identity/domain/ports";
import { USER_LOGGED_IN } from "@labgate/api/modules/identity/application/logs";
import { RefreshToken } from "@labgate/api/modules/identity/domain/entities";
import { Config } from "@yasa/nest-config";
import { authConfig, type AuthConfig } from "@labgate/api/integrations/config";

@CommandHandler(LoginCommand)
export class LoginHandler implements ICommandHandler<LoginCommand> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY) private readonly refreshTokens: RefreshTokenRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasher,
    @Inject(TOKEN_SERVICE) private readonly tokens: TokenService,
    @Config(authConfig) private readonly auth: AuthConfig
  ) {}

  async execute(command: LoginCommand) {
    const { email, password } = command.payload;
    const user = await this.users.findByEmail(email);

    if (!user) {
      throw INVALID_CREDENTIALS.create();
    }

    if (!user.isActive) {
      throw INVALID_CREDENTIALS.create();
    }

    const isValid = await user.password.verify(password, this.hasher);

    if (!isValid) {
      throw INVALID_CREDENTIALS.create();
    }

    const accessToken = await this.tokens.sign({
      id: user.id.toString(),
      roles: [user.role]
    });

    // Generate refresh token with configured expiry
    const refreshToken = RefreshToken.create({
      userId: user.id,
      expiresInDays: this.auth.refreshTokenExpiresInDays
    });

    await this.refreshTokens.save(refreshToken);

    USER_LOGGED_IN.log({
      userId: user.id.toString(),
      email: user.email.toString()
    });

    return {
      accessToken,
      refreshToken: refreshToken.token.toString()
    };
  }
}
