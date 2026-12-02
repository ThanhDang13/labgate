import { Body, Controller, Param } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { Response } from "@yasa/nest-http";
import { ContractRoute } from "@labgate/api/integrations/security/decorator";
import {
  createReaderContract,
  updateReaderContract,
  revokeReaderContract,
  getReaderContract,
  listReadersContract
} from "@labgate/contracts-http/access-control";
import { CreateReaderCommand } from "@labgate/api/modules/access-control/application/commands/create-reader.command";
import { UpdateReaderCommand } from "@labgate/api/modules/access-control/application/commands/update-reader.command";
import { RevokeReaderCommand } from "@labgate/api/modules/access-control/application/commands/revoke-reader.command";
import { GetReaderQuery } from "@labgate/api/modules/access-control/application/queries/get-reader.query";
import { ListReadersQuery } from "@labgate/api/modules/access-control/application/queries/list-readers.query";
import {
  CreateReaderInputDto,
  CreateReaderOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/create-reader.dto";
import {
  UpdateReaderParamsDto,
  UpdateReaderInputDto,
  UpdateReaderOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/update-reader.dto";
import {
  RevokeReaderParamsDto,
  RevokeReaderOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/revoke-reader.dto";
import {
  GetReaderParamsDto,
  GetReaderOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/get-reader.dto";
import { ListReadersOutputDto } from "@labgate/api/modules/access-control/presentation/dto/list-readers.dto";

const CreateReaderRoute = ContractRoute(createReaderContract);
const UpdateReaderRoute = ContractRoute(updateReaderContract);
const RevokeReaderRoute = ContractRoute(revokeReaderContract);
const GetReaderRoute = ContractRoute(getReaderContract);
const ListReadersRoute = ContractRoute(listReadersContract);

@ApiTags("ADMIN_READERS")
@Controller()
export class AdminReaderController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @CreateReaderRoute
  @Response(CreateReaderOutputDto)
  async createReader(@Body() dto: CreateReaderInputDto) {
    return this.commandBus.execute(new CreateReaderCommand(dto));
  }

  @UpdateReaderRoute
  @Response(UpdateReaderOutputDto)
  async updateReader(@Param() params: UpdateReaderParamsDto, @Body() dto: UpdateReaderInputDto) {
    return this.commandBus.execute(
      new UpdateReaderCommand({
        readerId: params.readerId,
        ...dto
      })
    );
  }

  @RevokeReaderRoute
  @Response(RevokeReaderOutputDto)
  async revokeReader(@Param() params: RevokeReaderParamsDto) {
    return this.commandBus.execute(new RevokeReaderCommand({ readerId: params.readerId }));
  }

  @GetReaderRoute
  @Response(GetReaderOutputDto)
  async getReader(@Param() params: GetReaderParamsDto) {
    return this.queryBus.execute(new GetReaderQuery({ publicKey: params.publicKey }));
  }

  @ListReadersRoute
  @Response(ListReadersOutputDto)
  async listReaders() {
    return this.queryBus.execute(new ListReadersQuery({}));
  }
}

