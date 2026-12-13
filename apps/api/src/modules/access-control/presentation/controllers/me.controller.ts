import { Controller, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { QueryBus } from "@nestjs/cqrs";
import { Response } from "@yasa/nest-http";
import { SkipThrottle } from "@nestjs/throttler";
import {
  listMyAccessLogsContract,
  getMyAccessSummaryContract
} from "@labgate/contracts-http/access-control";
import { ListMyAccessLogsQuery } from "@labgate/api/modules/access-control/application/queries/list-my-access-logs.query";
import { GetMyAccessSummaryQuery } from "@labgate/api/modules/access-control/application/queries/get-my-access-summary.query";
import {
  ListMyAccessLogsQueryDto,
  ListMyAccessLogsOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/list-my-access-logs.dto";
import { GetMyAccessSummaryOutputDto } from "@labgate/api/modules/access-control/presentation/dto/get-my-access-summary.dto";
import { ContractRoute } from "@labgate/api/integrations/security/decorator";
import { CurrentUser, type JwtPayload } from "@yasa/nest-jwt";

const ListMyAccessLogsRoute = ContractRoute(listMyAccessLogsContract);
const GetMyAccessSummaryRoute = ContractRoute(getMyAccessSummaryContract);

@ApiTags("ME")
@Controller()
export class MeController {
  constructor(private readonly queryBus: QueryBus) {}

  @SkipThrottle()  // No throttle for authenticated self queries
  @ListMyAccessLogsRoute
  @Response(ListMyAccessLogsOutputDto)
  async listMyAccessLogs(@Query() query: ListMyAccessLogsQueryDto, @CurrentUser() user: JwtPayload) {
    return this.queryBus.execute(
      new ListMyAccessLogsQuery({
        userId: user.id,  // Always the caller - students see only their own logs
        roomId: query.roomId,
        from: query.from,
        to: query.to,
        pageIndex: query.pageIndex,
        pageSize: query.pageSize,
        sortBy: query.sortBy,
        order: query.order
      })
    );
  }

  @SkipThrottle()  // No throttle for authenticated self queries
  @GetMyAccessSummaryRoute
  @Response(GetMyAccessSummaryOutputDto)
  async getMyAccessSummary(@CurrentUser() user: JwtPayload) {
    return this.queryBus.execute(
      new GetMyAccessSummaryQuery({
        userId: user.id
      })
    );
  }
}
