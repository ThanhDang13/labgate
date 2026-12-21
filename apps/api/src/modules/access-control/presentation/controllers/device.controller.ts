import { Body, Controller, Param, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { Response } from "@yasa/nest-http";
import { Throttle, SkipThrottle } from "@nestjs/throttler";
import {
  createChallengeContract,
  registerDeviceContract,
  revokeDeviceContract,
  selfRevokeDeviceContract,
  listDeviceAuditLogsContract,
  requestDeviceUnlockContract,
  getMyDeviceUnlockRequestContract
} from "@labgate/contracts-http/access-control";
import { CreateChallengeCommand } from "@labgate/api/modules/access-control/application/commands/create-challenge.command";
import { RegisterDeviceCommand } from "@labgate/api/modules/access-control/application/commands/register-device.command";
import { RevokeDeviceCommand } from "@labgate/api/modules/access-control/application/commands/revoke-device.command";
import { RequestDeviceUnlockCommand } from "@labgate/api/modules/access-control/application/commands/request-device-unlock.command";
import { SelfRevokeDeviceCommand } from "@labgate/api/modules/access-control/application/commands/self-revoke-device.command";
import { GetMyDeviceUnlockRequestQuery } from "@labgate/api/modules/access-control/application/queries/get-my-device-unlock-request.query";
import { ListDeviceAuditLogsQuery } from "@labgate/api/modules/access-control/application/queries/list-device-audit-logs.query";
import { CreateChallengeOutputDto } from "@labgate/api/modules/access-control/presentation/dto/create-challenge.dto";
import {
  RegisterDeviceInputDto,
  RegisterDeviceOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/register-device.dto";
import {
  RevokeDeviceParamsDto,
  RevokeDeviceOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/revoke-device.dto";
import {
  SelfRevokeDeviceInputDto,
  SelfRevokeDeviceOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/self-revoke-device.dto";
import {
  ListDeviceAuditLogsInputDto,
  ListDeviceAuditLogsOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/list-device-audit-logs.dto";
import {
  RequestDeviceUnlockInputDto,
  RequestDeviceUnlockOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/request-device-unlock.dto";
import { GetMyDeviceUnlockRequestOutputDto } from "@labgate/api/modules/access-control/presentation/dto/get-my-device-unlock-request.dto";
import { ContractRoute } from "@labgate/api/integrations/security/decorator";
import { CurrentUser, type JwtPayload } from "@yasa/nest-jwt";
import { ROLES } from "@labgate/shared";

const CreateChallengeRoute = ContractRoute(createChallengeContract);
const RegisterDeviceRoute = ContractRoute(registerDeviceContract);
const RevokeDeviceRoute = ContractRoute(revokeDeviceContract);
const SelfRevokeDeviceRoute = ContractRoute(selfRevokeDeviceContract);
const ListDeviceAuditLogsRoute = ContractRoute(listDeviceAuditLogsContract);
const RequestDeviceUnlockRoute = ContractRoute(requestDeviceUnlockContract);
const GetMyDeviceUnlockRequestRoute = ContractRoute(getMyDeviceUnlockRequestContract);

@ApiTags("DEVICE")
@Controller()
export class DeviceController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @Throttle({ short: { limit: 3, ttl: 1000 } })  // 3 attempts per second
  @CreateChallengeRoute
  @Response(CreateChallengeOutputDto)
  async createChallenge(@CurrentUser() user: JwtPayload) {
    return this.commandBus.execute(
      new CreateChallengeCommand({
        userId: user.id
      })
    );
  }

  @Throttle({ short: { limit: 3, ttl: 1000 } })  // 3 attempts per second (signature verification)
  @RegisterDeviceRoute
  @Response(RegisterDeviceOutputDto)
  async registerDevice(@Body() dto: RegisterDeviceInputDto, @CurrentUser() user: JwtPayload) {
    return this.commandBus.execute(
      new RegisterDeviceCommand({
        userId: user.id,
        challengeId: dto.challengeId,
        publicKey: dto.publicKey,
        signature: dto.signature
      })
    );
  }

  @Throttle({ medium: { limit: 5, ttl: 10000 } })  // 5 revocations per 10 seconds
  @SelfRevokeDeviceRoute
  @Response(SelfRevokeDeviceOutputDto)
  async selfRevokeDevice(@Body() dto: SelfRevokeDeviceInputDto, @CurrentUser() user: JwtPayload) {
    return this.commandBus.execute(
      new SelfRevokeDeviceCommand({
        userId: user.id,
        deviceId: dto.deviceId,
        timestamp: dto.timestamp,
        signature: dto.signature
      })
    );
  }

  @Throttle({ medium: { limit: 5, ttl: 10000 } })  // 5 revocations per 10 seconds
  @RevokeDeviceRoute
  @Response(RevokeDeviceOutputDto)
  async revokeDevice(@Param() params: RevokeDeviceParamsDto, @CurrentUser() user: JwtPayload) {
    return this.commandBus.execute(
      new RevokeDeviceCommand({
        deviceId: params.deviceId,
        revokedBy: user.id
      })
    );
  }

  @Throttle({ medium: { limit: 3, ttl: 60000 } })  // 3 unlock requests per minute
  @RequestDeviceUnlockRoute
  @Response(RequestDeviceUnlockOutputDto)
  async requestDeviceUnlock(
    @Body() dto: RequestDeviceUnlockInputDto,
    @CurrentUser() user: JwtPayload
  ) {
    return this.commandBus.execute(
      new RequestDeviceUnlockCommand({
        userId: user.id,
        reason: dto.reason
      })
    );
  }

  @SkipThrottle()  // No throttle for authenticated status checks
  @GetMyDeviceUnlockRequestRoute
  @Response(GetMyDeviceUnlockRequestOutputDto)
  async getMyUnlockRequest(@CurrentUser() user: JwtPayload) {
    return this.queryBus.execute(
      new GetMyDeviceUnlockRequestQuery({
        userId: user.id
      })
    );
  }

  @ListDeviceAuditLogsRoute
  @Response(ListDeviceAuditLogsOutputDto)
  async listDeviceAuditLogs(@Query() query: ListDeviceAuditLogsInputDto, @CurrentUser() user: JwtPayload) {
    const isAdmin = user.roles.includes(ROLES.SUPER_ADMIN);
    return this.queryBus.execute(
      new ListDeviceAuditLogsQuery({
        deviceId: query.deviceId,
        userId: query.userId ?? (isAdmin ? undefined : user.id),
        userSearch: query.userSearch,
        includeOtherActor: isAdmin,
        pageIndex: query.pageIndex,
        pageSize: query.pageSize,
        sortBy: query.sortBy,
        order: query.order
      })
    );
  }
}
