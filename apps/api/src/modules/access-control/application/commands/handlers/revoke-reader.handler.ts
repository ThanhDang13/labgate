import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { RevokeReaderCommand } from "@labgate/api/modules/access-control/application/commands/revoke-reader.command";
import { RevokeReaderPolicy } from "@labgate/api/modules/access-control/application/policies/revoke-reader.policy";
import { READER_REPOSITORY } from "@labgate/api/modules/access-control/application/ports";
import type { ReaderRepository } from "@labgate/api/modules/access-control/application/ports";
import { ReaderId } from "@labgate/api/modules/access-control/domain/value-objects";
import { READER_NOT_FOUND } from "@labgate/api/modules/access-control/application/errors";

@CommandHandler(RevokeReaderCommand)
export class RevokeReaderHandler implements ICommandHandler<RevokeReaderCommand> {
  constructor(
    @Inject(READER_REPOSITORY)
    private readonly readerRepository: ReaderRepository
  ) {}

  @Authorize<RevokeReaderCommand>(RevokeReaderPolicy)
  @Transactional(primaryDatabase)
  async execute(command: RevokeReaderCommand) {
    const { readerId } = command.payload;

    const reader = await this.readerRepository.findById(ReaderId.rehydrate(readerId));

    if (!reader) {
      throw READER_NOT_FOUND.create();
    }

    reader.revoke();

    await this.readerRepository.save(reader);

    return {
      id: reader.id.toString(),
      status: reader.status,
      updatedAt: reader.updatedAt.toISOString()
    };
  }
}
