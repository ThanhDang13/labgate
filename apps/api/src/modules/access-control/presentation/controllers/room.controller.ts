import { Body, Controller, Param, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { Response } from "@yasa/nest-http";
import {
  createRoomContract,
  updateRoomContract,
  changeRoomStatusContract,
  listRoomsContract,
  listManagedRoomsContract,
  listAllRoomsContract,
  getRoomContract,
  grantRoomAccessContract,
  revokeRoomAccessContract,
  assignRoomManagerContract,
  revokeRoomManagerContract,
  listRoomManagersContract,
  listRoomAccessContract,
  lookupRoomAccessCandidatesContract,
  listAccessLogsContract
} from "@labgate/contracts-http/access-control";
import { CreateRoomCommand } from "@labgate/api/modules/access-control/application/commands/create-room.command";
import { UpdateRoomCommand } from "@labgate/api/modules/access-control/application/commands/update-room.command";
import { ChangeRoomStatusCommand } from "@labgate/api/modules/access-control/application/commands/change-room-status.command";
import { GrantRoomAccessCommand } from "@labgate/api/modules/access-control/application/commands/grant-room-access.command";
import { RevokeRoomAccessCommand } from "@labgate/api/modules/access-control/application/commands/revoke-room-access.command";
import { AssignRoomManagerCommand } from "@labgate/api/modules/access-control/application/commands/assign-room-manager.command";
import { RevokeRoomManagerCommand } from "@labgate/api/modules/access-control/application/commands/revoke-room-manager.command";
import { ListRoomsQuery } from "@labgate/api/modules/access-control/application/queries/list-rooms.query";
import { ListManagedRoomsQuery } from "@labgate/api/modules/access-control/application/queries/list-managed-rooms.query";
import { ListAllRoomsQuery } from "@labgate/api/modules/access-control/application/queries/list-all-rooms.query";
import { GetRoomQuery } from "@labgate/api/modules/access-control/application/queries/get-room.query";
import { ListRoomManagersQuery } from "@labgate/api/modules/access-control/application/queries/list-room-managers.query";
import { ListRoomAccessQuery } from "@labgate/api/modules/access-control/application/queries/list-room-access.query";
import { LookupRoomAccessCandidatesQuery } from "@labgate/api/modules/access-control/application/queries/lookup-room-access-candidates.query";
import { ListAccessLogsQuery } from "@labgate/api/modules/access-control/application/queries/list-access-logs.query";
import {
  CreateRoomInputDto,
  CreateRoomOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/create-room.dto";
import {
  UpdateRoomParamsDto,
  UpdateRoomInputDto,
  UpdateRoomOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/update-room.dto";
import {
  ChangeRoomStatusParamsDto,
  ChangeRoomStatusInputDto,
  ChangeRoomStatusOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/change-room-status.dto";
import {
  ListRoomsQueryDto,
  ListRoomsOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/list-rooms.dto";
import {
  ListManagedRoomsQueryDto,
  ListManagedRoomsOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/list-managed-rooms.dto";
import {
  ListAllRoomsQueryDto,
  ListAllRoomsOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/list-all-rooms.dto";
import {
  GetRoomParamsDto,
  GetRoomOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/get-room.dto";
import {
  GrantRoomAccessParamsDto,
  GrantRoomAccessInputDto,
  GrantRoomAccessOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/grant-room-access.dto";
import {
  RevokeRoomAccessParamsDto,
  RevokeRoomAccessOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/revoke-room-access.dto";
import {
  AssignRoomManagerParamsDto,
  AssignRoomManagerInputDto,
  AssignRoomManagerOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/assign-room-manager.dto";
import {
  RevokeRoomManagerParamsDto,
  RevokeRoomManagerOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/revoke-room-manager.dto";
import {
  ListRoomManagersParamsDto,
  ListRoomManagersOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/list-room-managers.dto";
import {
  ListRoomAccessParamsDto,
  ListRoomAccessOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/list-room-access.dto";
import {
  LookupRoomAccessCandidatesParamsDto,
  LookupRoomAccessCandidatesInputDto,
  LookupRoomAccessCandidatesOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/lookup-room-access-candidates.dto";
import {
  ListAccessLogsQueryDto,
  ListAccessLogsOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/list-access-logs.dto";
import { ContractRoute } from "@labgate/api/integrations/security/decorator";
import { CurrentUser, type JwtPayload } from "@yasa/nest-jwt";

const CreateRoomRoute = ContractRoute(createRoomContract);
const UpdateRoomRoute = ContractRoute(updateRoomContract);
const ChangeRoomStatusRoute = ContractRoute(changeRoomStatusContract);
const ListRoomsRoute = ContractRoute(listRoomsContract);
const ListManagedRoomsRoute = ContractRoute(listManagedRoomsContract);
const ListAllRoomsRoute = ContractRoute(listAllRoomsContract);
const GetRoomRoute = ContractRoute(getRoomContract);
const GrantRoomAccessRoute = ContractRoute(grantRoomAccessContract);
const RevokeRoomAccessRoute = ContractRoute(revokeRoomAccessContract);
const AssignRoomManagerRoute = ContractRoute(assignRoomManagerContract);
const RevokeRoomManagerRoute = ContractRoute(revokeRoomManagerContract);
const ListRoomManagersRoute = ContractRoute(listRoomManagersContract);
const ListRoomAccessRoute = ContractRoute(listRoomAccessContract);
const LookupRoomAccessCandidatesRoute = ContractRoute(lookupRoomAccessCandidatesContract);
const ListAccessLogsRoute = ContractRoute(listAccessLogsContract);

@ApiTags("ROOM")
@Controller()
export class RoomController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @CreateRoomRoute
  @Response(CreateRoomOutputDto)
  async createRoom(@Body() dto: CreateRoomInputDto): Promise<InstanceType<typeof CreateRoomOutputDto>> {
    return this.commandBus.execute(
      new CreateRoomCommand({
        name: dto.name,
        building: dto.building,
        floor: dto.floor,
        operatingHoursStart: dto.operatingHoursStart,
        operatingHoursEnd: dto.operatingHoursEnd,
        requiresExplicitAccess: dto.requiresExplicitAccess
      })
    );
  }

  @UpdateRoomRoute
  @Response(UpdateRoomOutputDto)
  async updateRoom(@Param() params: UpdateRoomParamsDto, @Body() dto: UpdateRoomInputDto): Promise<InstanceType<typeof UpdateRoomOutputDto>> {
    return this.commandBus.execute(
      new UpdateRoomCommand({
        roomId: params.roomId,
        ...dto
      })
    );
  }

  @ChangeRoomStatusRoute
  @Response(ChangeRoomStatusOutputDto)
  async changeRoomStatus(@Param() params: ChangeRoomStatusParamsDto, @Body() dto: ChangeRoomStatusInputDto): Promise<InstanceType<typeof ChangeRoomStatusOutputDto>> {
    return this.commandBus.execute(
      new ChangeRoomStatusCommand({
        roomId: params.roomId,
        status: dto.status
      })
    );
  }

  @ListRoomsRoute
  @Response(ListRoomsOutputDto)
  async listRooms(@Query() query: ListRoomsQueryDto, @CurrentUser() user: JwtPayload) {
    return this.queryBus.execute(
      new ListRoomsQuery({
        pageIndex: query.pageIndex,
        pageSize: query.pageSize,
        sortBy: query.sortBy,
        order: query.order,
        userId: user.id,
        userRoles: user.roles
      })
    );
  }

  @ListManagedRoomsRoute
  @Response(ListManagedRoomsOutputDto)
  async listManagedRooms(@Query() query: ListManagedRoomsQueryDto, @CurrentUser() user: JwtPayload) {
    return this.queryBus.execute(
      new ListManagedRoomsQuery({
        pageIndex: query.pageIndex,
        pageSize: query.pageSize,
        sortBy: query.sortBy,
        order: query.order,
        instructorId: user.id
      })
    );
  }

  @ListAllRoomsRoute
  @Response(ListAllRoomsOutputDto)
  async listAllRooms(@Query() query: ListAllRoomsQueryDto) {
    return this.queryBus.execute(
      new ListAllRoomsQuery({
        pageIndex: query.pageIndex,
        pageSize: query.pageSize,
        sortBy: query.sortBy,
        order: query.order,
        status: query.status
      })
    );
  }

  @GetRoomRoute
  @Response(GetRoomOutputDto)
  async getRoom(@Param() params: GetRoomParamsDto, @CurrentUser() user: JwtPayload) {
    return this.queryBus.execute(
      new GetRoomQuery({
        roomId: params.roomId,
        userId: user.id,
        userRoles: user.roles
      })
    );
  }

  @GrantRoomAccessRoute
  @Response(GrantRoomAccessOutputDto)
  async grantRoomAccess(
    @Param() params: GrantRoomAccessParamsDto,
    @Body() dto: GrantRoomAccessInputDto,
    @CurrentUser() user: JwtPayload
  ): Promise<InstanceType<typeof GrantRoomAccessOutputDto>> {
    return this.commandBus.execute(
      new GrantRoomAccessCommand({
        roomId: params.roomId,
        userId: dto.userId,
        expiresAt: dto.expiresAt ?? null,
        grantedBy: user.id
      })
    );
  }

  @RevokeRoomAccessRoute
  @Response(RevokeRoomAccessOutputDto)
  async revokeRoomAccess(@Param() params: RevokeRoomAccessParamsDto): Promise<InstanceType<typeof RevokeRoomAccessOutputDto>> {
    return this.commandBus.execute(
      new RevokeRoomAccessCommand({
        roomAccessId: params.roomAccessId
      })
    );
  }

  @AssignRoomManagerRoute
  @Response(AssignRoomManagerOutputDto)
  async assignRoomManager(
    @Param() params: AssignRoomManagerParamsDto,
    @Body() dto: AssignRoomManagerInputDto,
    @CurrentUser() user: JwtPayload
  ): Promise<InstanceType<typeof AssignRoomManagerOutputDto>> {
    return this.commandBus.execute(
      new AssignRoomManagerCommand({
        instructorId: dto.instructorId,
        roomId: params.roomId,
        assignedBy: user.id
      })
    );
  }

  @RevokeRoomManagerRoute
  @Response(RevokeRoomManagerOutputDto)
  async revokeRoomManager(@Param() params: RevokeRoomManagerParamsDto): Promise<InstanceType<typeof RevokeRoomManagerOutputDto>> {
    return this.commandBus.execute(
      new RevokeRoomManagerCommand({
        roomManagerId: params.roomManagerId
      })
    );
  }

  @ListRoomManagersRoute
  @Response(ListRoomManagersOutputDto)
  async listRoomManagers(@Param() params: ListRoomManagersParamsDto) {
    return this.queryBus.execute(
      new ListRoomManagersQuery({
        roomId: params.roomId
      })
    );
  }

  @ListRoomAccessRoute
  @Response(ListRoomAccessOutputDto)
  async listRoomAccess(@Param() params: ListRoomAccessParamsDto) {
    return this.queryBus.execute(
      new ListRoomAccessQuery({
        roomId: params.roomId
      })
    );
  }

  @LookupRoomAccessCandidatesRoute
  @Response(LookupRoomAccessCandidatesOutputDto)
  async lookupRoomAccessCandidates(
    @Param() params: LookupRoomAccessCandidatesParamsDto,
    @Body() dto: LookupRoomAccessCandidatesInputDto
  ) {
    return this.queryBus.execute(
      new LookupRoomAccessCandidatesQuery({
        roomId: params.roomId,
        identifiers: dto.identifiers
      })
    );
  }

  @ListAccessLogsRoute
  @Response(ListAccessLogsOutputDto)
  async listAccessLogs(@Query() query: ListAccessLogsQueryDto) {
    return this.queryBus.execute(
      new ListAccessLogsQuery({
        roomId: query.roomId,
        userId: query.userId,
        userSearch: query.userSearch,
        pageIndex: query.pageIndex,
        pageSize: query.pageSize,
        sortBy: query.sortBy,
        order: query.order
      })
    );
  }
}
