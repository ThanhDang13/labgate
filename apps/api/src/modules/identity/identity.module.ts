import { Module } from "@nestjs/common";
import { IdentityController } from "@labgate/api/modules/identity/presentation/controllers/identity.controller";
import { UserManagementController } from "@labgate/api/modules/identity/presentation/controllers/user-management.controller";
import { DrizzleUserRepository } from "@labgate/api/modules/identity/infrastructure/persistence/drizzle-user.repository";
import { DrizzleRefreshTokenRepository } from "@labgate/api/modules/identity/infrastructure/persistence/drizzle-refresh-token.repository";
import { DrizzlePasswordResetTokenRepository } from "@labgate/api/modules/identity/infrastructure/persistence/drizzle-password-reset-token.repository";
import { Argon2PasswordHasher } from "@labgate/api/modules/identity/infrastructure/adapters/argon2-password-hasher";
import { Sha256TokenHasher } from "@labgate/api/modules/identity/infrastructure/adapters/sha256-token-hasher";
import { ConsoleEmailSender } from "@labgate/api/modules/identity/infrastructure/adapters/console-email-sender";
import { USER_REPOSITORY, REFRESH_TOKEN_REPOSITORY, PASSWORD_RESET_TOKEN_REPOSITORY } from "@labgate/api/modules/identity/application/ports";
import { PASSWORD_HASHER, TOKEN_HASHER, EMAIL_SENDER } from "@labgate/api/modules/identity/domain/ports";
import { InternalSubjectResolver } from "@labgate/api/modules/identity/application/policies/internal-subject.resolver";
import { InitResourceResolver } from "@labgate/api/modules/identity/application/policies/init-resource.resolver";
import { GetMeResourceResolver } from "@labgate/api/modules/identity/application/policies/get-me-resource.resolver";
import * as CommandHandlers from "@labgate/api/modules/identity/application/commands/handlers";
import * as QueryHandlers from "@labgate/api/modules/identity/application/queries/handlers";

const commandHandlers = Object.values(CommandHandlers);
const queryHandlers = Object.values(QueryHandlers);

@Module({
  controllers: [IdentityController, UserManagementController],
  providers: [
    ...commandHandlers,
    ...queryHandlers,
    { provide: USER_REPOSITORY, useClass: DrizzleUserRepository },
    { provide: REFRESH_TOKEN_REPOSITORY, useClass: DrizzleRefreshTokenRepository },
    { provide: PASSWORD_RESET_TOKEN_REPOSITORY, useClass: DrizzlePasswordResetTokenRepository },
    { provide: PASSWORD_HASHER, useClass: Argon2PasswordHasher },
    { provide: TOKEN_HASHER, useClass: Sha256TokenHasher },
    { provide: EMAIL_SENDER, useClass: ConsoleEmailSender },
    InternalSubjectResolver,
    InitResourceResolver,
    GetMeResourceResolver
  ],
  exports: [USER_REPOSITORY, REFRESH_TOKEN_REPOSITORY]
})
export class IdentityModule {}
