import { Controller, Param, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { Response } from "@yasa/nest-http";
import {
  listDeviceUnlockRequestsContract,
  rejectDeviceUnlockRequestContract,
  approveDeviceUnlockRequestContract
} from "@labgate/contracts-http/access-control";
import { ApproveDeviceUnlockRequestCommand } from "@labgate/api/modules/access-control/application/commands/approve-device-unlock-request.command";
import { ListDeviceUnlockRequestsQuery } from "@labgate/api/modules/access-control/application/queries/list-device-unlock-requests.query";
import { ListDeviceUnlockRequestsQueryDto, ListDeviceUnlockRequestsOutputDto } from "@labgate/api/modules/access-control/presentation/dto/list-device-unlock-requests.dto";
import {
  ApproveDeviceUnlockRequestParamsDto,
  ApproveDeviceUnlockRequestOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/approve-device-unlock-request.dto";
import { RejectDeviceUnlockRequestCommand } from "@labgate/api/modules/access-control/application/commands/reject-device-unlock-request.command";
import {
  RejectDeviceUnlockRequestParamsDto,
  RejectDeviceUnlockRequestOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/reject-device-unlock-request.dto";
import { ContractRoute } from "@labgate/api/integrations/security/decorator";
import { CurrentUser, type JwtPayload } from "@yasa/nest-jwt";

const RejectDeviceUnlockRequestRoute = ContractRoute(rejectDeviceUnlockRequestContract);
const ListDeviceUnlockRequestsRoute = ContractRoute(listDeviceUnlockRequestsContract);
const ApproveDeviceUnlockRequestRoute = ContractRoute(approveDeviceUnlockRequestContract);

@ApiTags("ADMIN_DEVICES")
@Controller()
export class AdminDeviceController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ListDeviceUnlockRequestsRoute
  @Response(ListDeviceUnlockRequestsOutputDto)
  async listDeviceUnlockRequests(
    @Query() query: ListDeviceUnlockRequestsQueryDto,
    @CurrentUser() user: JwtPayload
  ) {
    return this.queryBus.execute(
      new ListDeviceUnlockRequestsQuery({
        status: query.status,
        pageIndex: query.pageIndex,
        pageSize: query.pageSize,
        order: query.order
      })
    );
  }

  @RejectDeviceUnlockRequestRoute
  @Response(RejectDeviceUnlockRequestOutputDto)
  async rejectDeviceUnlockRequest(
    @Param() params: RejectDeviceUnlockRequestParamsDto,
    @CurrentUser() user: JwtPayload
  ) {
    return this.commandBus.execute(
      new RejectDeviceUnlockRequestCommand({ requestId: params.requestId, rejectedBy: user.id })
    );
  }

  @ApproveDeviceUnlockRequestRoute
  @Response(ApproveDeviceUnlockRequestOutputDto)
  async approveDeviceUnlockRequest(
    @Param() params: ApproveDeviceUnlockRequestParamsDto,
    @CurrentUser() user: JwtPayload
  ) {
    return this.commandBus.execute(
      new ApproveDeviceUnlockRequestCommand({
        requestId: params.requestId,
        approvedBy: user.id
      })
    );
  }
}
