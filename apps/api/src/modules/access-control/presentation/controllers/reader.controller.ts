import { Body, Controller, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CommandBus } from "@nestjs/cqrs";
import { Response } from "@yasa/nest-http";
import { Throttle, SkipThrottle } from "@nestjs/throttler";
import { ContractRoute } from "@labgate/api/integrations/security/decorator";
import { createReaderSessionContract, readerGrantAccessContract } from "@labgate/contracts-http/access-control";
import { CreateReaderSessionCommand } from "@labgate/api/modules/access-control/application/commands/create-reader-session.command";
import { ReaderGrantAccessCommand } from "@labgate/api/modules/access-control/application/commands/reader-grant-access.command";
import {
  CreateReaderSessionInputDto,
  CreateReaderSessionOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/create-reader-session.dto";
import {
  ReaderGrantAccessInputDto,
  ReaderGrantAccessOutputDto
} from "@labgate/api/modules/access-control/presentation/dto/reader-grant-access.dto";

const CreateReaderSessionRoute = ContractRoute(createReaderSessionContract);
const ReaderGrantAccessRoute = ContractRoute(readerGrantAccessContract);

@ApiTags("READERS")
@Controller()
export class ReaderController {
  constructor(private readonly commandBus: CommandBus) {}

  @Throttle({ short: { limit: 5, ttl: 1000 } })  // 5 attempts per second
  @CreateReaderSessionRoute
  @Response(CreateReaderSessionOutputDto)
  async createSession(@Body() dto: CreateReaderSessionInputDto) {
    return this.commandBus.execute(new CreateReaderSessionCommand(dto));
  }

  @Throttle({ short: { limit: 10, ttl: 1000 } })  // 10 attempts per second
  @ReaderGrantAccessRoute
  @Response(ReaderGrantAccessOutputDto)
  async grantAccess(@Body() dto: ReaderGrantAccessInputDto) {
    return this.commandBus.execute(new ReaderGrantAccessCommand(dto));
  }
}
