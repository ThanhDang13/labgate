import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { InitSuperadminCommand } from "@labgate/api/modules/identity/application/commands/init-superadmin.command";
import { TOKEN_SERVICE, type TokenService } from "@yasa/nest-jwt";
import {
  USER_REPOSITORY,
  REFRESH_TOKEN_REPOSITORY,
  type UserRepository,
  type RefreshTokenRepository
} from "@labgate/api/modules/identity/application/ports";
import { USER_ALREADY_EXISTS, INIT_CLOSED } from "@labgate/api/modules/identity/application/errors";
import { PASSWORD_HASHER, type PasswordHasher } from "@labgate/api/modules/identity/domain/ports";
import { User, RefreshToken } from "@labgate/api/modules/identity/domain/entities";
import { Email, Password } from "@labgate/api/modules/identity/domain/value-objects";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { Authorize } from "@yasa/nest-policy";
import { InitPolicy } from "@labgate/api/modules/identity/application/policies/init.policy";
import { ROLES } from "@labgate/shared";
import { Config } from "@yasa/nest-config";
import { authConfig, type AuthConfig } from "@labgate/api/integrations/config";

@CommandHandler(InitSuperadminCommand)
export class InitSuperadminHandler implements ICommandHandler<InitSuperadminCommand> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY) private readonly refreshTokens: RefreshTokenRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasher,
    @Inject(TOKEN_SERVICE) private readonly tokens: TokenService,
    @Config(authConfig) private readonly auth: AuthConfig
  ) {}

  @Authorize<InitSuperadminCommand>(InitPolicy)
  @Transactional(primaryDatabase)
  async execute(command: InitSuperadminCommand) {
    const { email, fullname, password } = command.payload;

    // Double-check inside transaction to prevent race condition
    const usersExist = await this.users.exists();
    if (usersExist) {
      throw INIT_CLOSED.create();
    }

    const existingUser = await this.users.findByEmail(email);
    if (existingUser) {
      throw USER_ALREADY_EXISTS.create();
    }

    // This route is only accessible for the first user (enforced by InitPolicy)
    // Always create SUPER_ADMIN
    const user = User.create({
      email: Email.create(email),
      fullname,
      password: await Password.create(password, this.hasher),
      role: ROLES.SUPER_ADMIN
    });

    await this.users.save(user);

    const accessToken = await this.tokens.sign({ id: user.id.toString(), roles: [user.role] });

    // Generate refresh token
    const refreshToken = RefreshToken.create({
      userId: user.id,
      expiresInDays: this.auth.refreshTokenExpiresInDays
    });

    await this.refreshTokens.save(refreshToken);

    return {
      accessToken,
      refreshToken: refreshToken.token.toString()
    };
  }
}
