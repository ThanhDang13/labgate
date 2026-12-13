import { Body, Controller, Get, HttpCode, HttpStatus } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { Response } from "@yasa/nest-http";
import { Throttle, SkipThrottle } from "@nestjs/throttler";
import {
  loginContract,
  initSuperadminContract,
  getCurrentUserContract,
  refreshContract,
  logoutContract,
  requestPasswordResetContract,
  verifyOtpAndResetPasswordContract
} from "@labgate/contracts-http/identity";
import { LoginCommand } from "@labgate/api/modules/identity/application/commands/login.command";
import { InitSuperadminCommand } from "@labgate/api/modules/identity/application/commands/init-superadmin.command";
import { RefreshTokenCommand } from "@labgate/api/modules/identity/application/commands/refresh-token.command";
import { LogoutCommand } from "@labgate/api/modules/identity/application/commands/logout.command";
import { RequestPasswordResetCommand } from "@labgate/api/modules/identity/application/commands/request-password-reset.command";
import { VerifyOtpAndResetPasswordCommand } from "@labgate/api/modules/identity/application/commands/verify-otp-reset-password.command";
import { GetMeQuery } from "@labgate/api/modules/identity/application/queries/get-me.query";
import {
  LoginInputDto,
  LoginOutputDto
} from "@labgate/api/modules/identity/presentation/dto/login.dto";
import {
  InitSuperadminInputDto,
  InitSuperadminOutputDto
} from "@labgate/api/modules/identity/presentation/dto/init-superadmin.dto";
import {
  RefreshInputDto,
  RefreshOutputDto
} from "@labgate/api/modules/identity/presentation/dto/refresh.dto";
import {
  LogoutInputDto,
  LogoutOutputDto
} from "@labgate/api/modules/identity/presentation/dto/logout.dto";
import { GetCurrentUserOutputDto } from "@labgate/api/modules/identity/presentation/dto/get-current-user.dto";
import {
  RequestPasswordResetInputDto,
  RequestPasswordResetOutputDto
} from "@labgate/api/modules/identity/presentation/dto/request-password-reset.dto";
import {
  VerifyOtpAndResetPasswordInputDto,
  VerifyOtpAndResetPasswordOutputDto
} from "@labgate/api/modules/identity/presentation/dto/verify-otp-reset-password.dto";
import { ContractRoute } from "@labgate/api/integrations/security/decorator";
import { CurrentUser, type JwtPayload } from "@yasa/nest-jwt";
import { ContextStore, type PolicyContext } from "@yasa/nest-policy";

const LoginRoute = ContractRoute(loginContract);
const InitSuperadminRoute = ContractRoute(initSuperadminContract);
const GetCurrentUserRoute = ContractRoute(getCurrentUserContract);
const RefreshRoute = ContractRoute(refreshContract);
const LogoutRoute = ContractRoute(logoutContract);
const RequestPasswordResetRoute = ContractRoute(requestPasswordResetContract);
const VerifyOtpAndResetPasswordRoute = ContractRoute(verifyOtpAndResetPasswordContract);

@ApiTags("AUTH")
@Controller()
export class IdentityController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    @ContextStore() private readonly policyContext: PolicyContext
  ) {}

  @Throttle({ short: { limit: 5, ttl: 60000 } })  // 5 login attempts per minute (strict)
  @LoginRoute
  @Response(LoginOutputDto)
  async login(@Body() dto: LoginInputDto) {
    return this.commandBus.execute(
      new LoginCommand({
        email: dto.email,
        password: dto.password
      })
    );
  }

  @Throttle({ medium: { limit: 3, ttl: 60000 } })  // 3 init attempts per minute
  @InitSuperadminRoute
  @Response(InitSuperadminOutputDto)
  async initSuperadmin(@Body() dto: InitSuperadminInputDto) {
    return this.policyContext.from({ kind: "internal", raw: {} }).run(() =>
      this.commandBus.execute(
        new InitSuperadminCommand({
          email: dto.email,
          fullname: dto.fullname,
          password: dto.password
        })
      )
    );
  }

  @Throttle({ medium: { limit: 10, ttl: 60000 } })  // 10 refresh per minute
  @RefreshRoute
  @Response(RefreshOutputDto)
  async refresh(@Body() dto: RefreshInputDto) {
    return this.commandBus.execute(
      new RefreshTokenCommand({
        refreshToken: dto.refreshToken
      })
    );
  }

  @SkipThrottle()  // No throttle for logout
  @LogoutRoute
  @Response(LogoutOutputDto)
  async logout(@Body() dto: LogoutInputDto) {
    return this.commandBus.execute(
      new LogoutCommand({
        refreshToken: dto.refreshToken
      })
    );
  }

  @SkipThrottle()  // No throttle for authenticated endpoints
  @GetCurrentUserRoute
  @Response(GetCurrentUserOutputDto)
  async getCurrentUser(@CurrentUser() user: JwtPayload) {
    const me = await this.queryBus.execute(
      new GetMeQuery({
        userId: user.id
      })
    );

    return {
      id: me.id,
      roles: [me.role],
      email: me.email,
      fullname: me.fullname,
      studentId: me.studentId
    };
  }

  @SkipThrottle()  // No throttle for health check
  @Get("ping")
  ping() {
    return "pong";
  }

  @Throttle({ short: { limit: 3, ttl: 60000 } })  // 3 requests per minute
  @RequestPasswordResetRoute
  @Response(RequestPasswordResetOutputDto)
  async requestPasswordReset(@Body() dto: RequestPasswordResetInputDto) {
    return this.commandBus.execute(
      new RequestPasswordResetCommand({
        usernameOrEmail: dto.usernameOrEmail
      })
    );
  }

  @Throttle({ short: { limit: 5, ttl: 60000 } })  // 5 attempts per minute
  @VerifyOtpAndResetPasswordRoute
  @Response(VerifyOtpAndResetPasswordOutputDto)
  async verifyOtpAndResetPassword(@Body() dto: VerifyOtpAndResetPasswordInputDto) {
    return this.commandBus.execute(
      new VerifyOtpAndResetPasswordCommand({
        usernameOrEmail: dto.usernameOrEmail,
        otp: dto.otp,
        newPassword: dto.newPassword
      })
    );
  }
}
