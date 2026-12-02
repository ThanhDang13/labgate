import { Body, Controller, Get, HttpCode, HttpStatus } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { Response } from "@yasa/nest-http";
import {
  loginContract,
  initSuperadminContract,
  getCurrentUserContract,
  refreshContract,
  logoutContract
} from "@labgate/contracts-http/identity";
import { LoginCommand } from "@labgate/api/modules/identity/application/commands/login.command";
import { InitSuperadminCommand } from "@labgate/api/modules/identity/application/commands/init-superadmin.command";
import { RefreshTokenCommand } from "@labgate/api/modules/identity/application/commands/refresh-token.command";
import { LogoutCommand } from "@labgate/api/modules/identity/application/commands/logout.command";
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
import { GetCurrentUserQuery } from "@labgate/api/modules/identity/application/queries";
import { ContractRoute } from "@labgate/api/integrations/security/decorator";
import { CurrentUser, type JwtPayload } from "@yasa/nest-jwt";
import { ContextStore, Scope, type PolicyContext } from "@yasa/nest-policy";

const LoginRoute = ContractRoute(loginContract);
const InitSuperadminRoute = ContractRoute(initSuperadminContract);
const GetCurrentUserRoute = ContractRoute(getCurrentUserContract);
const RefreshRoute = ContractRoute(refreshContract);
const LogoutRoute = ContractRoute(logoutContract);

@ApiTags("AUTH")
@Controller()
export class IdentityController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    @ContextStore() private readonly policyContext: PolicyContext
  ) {}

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

  @RefreshRoute
  @Response(RefreshOutputDto)
  async refresh(@Body() dto: RefreshInputDto) {
    return this.commandBus.execute(
      new RefreshTokenCommand({
        refreshToken: dto.refreshToken
      })
    );
  }

  @LogoutRoute
  @Response(LogoutOutputDto)
  async logout(@Body() dto: LogoutInputDto) {
    return this.commandBus.execute(
      new LogoutCommand({
        refreshToken: dto.refreshToken
      })
    );
  }

  @GetCurrentUserRoute
  @Response(GetCurrentUserOutputDto)
  async getCurrentUser(@CurrentUser() user: JwtPayload) {
    return this.queryBus.execute(new GetCurrentUserQuery({ userId: user.id }));
    // return this.policyContext
    //   .from({ kind: "internal", raw: {} })
    //   .as("Controller")
    //   .run(() => this.queryBus.execute(new GetCurrentUserQuery({ userId: user.id })));
  }

  @Get("ping")
  ping() {
    return "pong";
  }
}
