import { Body, Controller, Param, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { Response } from "@yasa/nest-http";
import { ContractRoute } from "@labgate/api/integrations/security/decorator";
import { CurrentUser, type JwtPayload } from "@yasa/nest-jwt";
import {
  createUserContract,
  listUsersContract,
  getUserContract,
  updateUserContract,
  deleteUserContract,
  changePasswordContract
} from "@labgate/contracts-http/identity";
import {
  CreateUserCommand,
  UpdateUserCommand,
  DeleteUserCommand,
  ChangePasswordCommand
} from "@labgate/api/modules/identity/application/commands";
import {
  ListUsersQuery,
  GetUserQuery
} from "@labgate/api/modules/identity/application/queries";
import {
  CreateUserInputDto,
  CreateUserOutputDto
} from "@labgate/api/modules/identity/presentation/dto/create-user.dto";
import {
  ListUsersInputDto,
  ListUsersOutputDto
} from "@labgate/api/modules/identity/presentation/dto/list-users.dto";
import {
  GetUserOutputDto
} from "@labgate/api/modules/identity/presentation/dto/get-user.dto";
import {
  UpdateUserInputDto,
  UpdateUserOutputDto
} from "@labgate/api/modules/identity/presentation/dto/update-user.dto";
import {
  DeleteUserOutputDto
} from "@labgate/api/modules/identity/presentation/dto/delete-user.dto";
import {
  ChangePasswordInputDto,
  ChangePasswordOutputDto
} from "@labgate/api/modules/identity/presentation/dto/change-password.dto";

const CreateUserRoute = ContractRoute(createUserContract);
const ListUsersRoute = ContractRoute(listUsersContract);
const GetUserRoute = ContractRoute(getUserContract);
const UpdateUserRoute = ContractRoute(updateUserContract);
const DeleteUserRoute = ContractRoute(deleteUserContract);
const ChangePasswordRoute = ContractRoute(changePasswordContract);

@ApiTags("USER_MANAGEMENT")
@Controller()
export class UserManagementController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @CreateUserRoute
  @Response(CreateUserOutputDto)
  async createUser(@Body() dto: CreateUserInputDto, @CurrentUser() user: JwtPayload) {
    return this.commandBus.execute(
      new CreateUserCommand({
        email: dto.email,
        fullname: dto.fullname,
        password: dto.password,
        role: dto.role,
        studentId: dto.studentId,
        isActive: dto.isActive,
        canRegisterDevice: dto.canRegisterDevice
      })
    );
  }

  @ListUsersRoute
  @Response(ListUsersOutputDto)
  async listUsers(@Query() dto: ListUsersInputDto, @CurrentUser() user: JwtPayload) {
    return this.queryBus.execute(
      new ListUsersQuery({
        role: dto.role,
        isActive: dto.isActive,
        pageIndex: dto.pageIndex,
        pageSize: dto.pageSize,
        sortBy: dto.sortBy,
        order: dto.order
      })
    );
  }

  @GetUserRoute
  @Response(GetUserOutputDto)
  async getUser(@Param("id") id: string, @CurrentUser() user: JwtPayload) {
    return this.queryBus.execute(
      new GetUserQuery({
        userId: id
      })
    );
  }

  @UpdateUserRoute
  @Response(UpdateUserOutputDto)
  async updateUser(
    @Param("id") id: string,
    @Body() dto: UpdateUserInputDto,
    @CurrentUser() user: JwtPayload
  ) {
    return this.commandBus.execute(
      new UpdateUserCommand({
        userId: id,
        fullname: dto.fullname,
        role: dto.role,
        isActive: dto.isActive,
        canRegisterDevice: dto.canRegisterDevice
      })
    );
  }

  @DeleteUserRoute
  @Response(DeleteUserOutputDto)
  async deleteUser(@Param("id") id: string, @CurrentUser() user: JwtPayload) {
    return this.commandBus.execute(
      new DeleteUserCommand({
        userId: id
      })
    );
  }

  @ChangePasswordRoute
  @Response(ChangePasswordOutputDto)
  async changePassword(
    @Param("id") id: string,
    @Body() dto: ChangePasswordInputDto,
    @CurrentUser() user: JwtPayload
  ) {
    return this.commandBus.execute(
      new ChangePasswordCommand({
        userId: id,
        newPassword: dto.newPassword
      })
    );
  }
}
