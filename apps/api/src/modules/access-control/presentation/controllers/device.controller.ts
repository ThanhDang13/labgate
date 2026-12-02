import { Body, Controller, Param } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CommandBus } from "@nestjs/cqrs";
import { Response } from "@yasa/nest-http";
import {
  createChallengeContract,
  registerDeviceContract,
  grantAccessContract,
  revokeDeviceContract
} from "@labgate/contracts-http/access-control";
import { CreateChallengeCommand } from "@labgate/api/modules/access-control/application/commands/create-challenge.command";
import { RegisterDeviceCommand } from "@labgate/api/modules/access-control/application/commands/register-device.command";
import { GrantAccessCommand } from "@labgate/api/modules/access-control/application/commands/grant-access.command";
import { RevokeDeviceCommand } from "@labgate/api/modules/access-control/application/commands/revoke-device.command";
import { CreateChallengeOutputDto } from "@labgate/api/modules/access-control/presentation/dto/create-challenge.dto";
import {
  RegisterDeviceInputDto,
  RegisterDeviceOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/register-device.dto";
import {
  GrantAccessInputDto,
  GrantAccessOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/grant-access.dto";
import {
  RevokeDeviceParamsDto,
  RevokeDeviceOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/revoke-device.dto";
import { ContractRoute } from "@labgate/api/integrations/security/decorator";
import { CurrentUser, type JwtPayload } from "@yasa/nest-jwt";

const CreateChallengeRoute = ContractRoute(createChallengeContract);
const RegisterDeviceRoute = ContractRoute(registerDeviceContract);
const GrantAccessRoute = ContractRoute(grantAccessContract);
const RevokeDeviceRoute = ContractRoute(revokeDeviceContract);

@ApiTags("DEVICE")
@Controller()
export class DeviceController {
  constructor(private readonly commandBus: CommandBus) {}

  @CreateChallengeRoute
  @Response(CreateChallengeOutputDto)
  async createChallenge(@CurrentUser() user: JwtPayload) {
    return this.commandBus.execute(
      new CreateChallengeCommand({
        userId: user.id
      })
    );
  }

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

  @GrantAccessRoute
  @Response(GrantAccessOutputDto)
  async grantAccess(@Body() dto: GrantAccessInputDto, @CurrentUser() user: JwtPayload) {
    return this.commandBus.execute(
      new GrantAccessCommand({
        deviceId: dto.deviceId,
        roomId: dto.roomId,
        nonce: dto.nonce,
        timestamp: dto.timestamp,
        signature: dto.signature
      })
    );
  }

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
}
