import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { UpdateReaderCommand } from "@labgate/api/modules/access-control/application/commands/update-reader.command";
import { UpdateReaderPolicy } from "@labgate/api/modules/access-control/application/policies/update-reader.policy";
import { READER_REPOSITORY } from "@labgate/api/modules/access-control/application/ports";
import type { ReaderRepository } from "@labgate/api/modules/access-control/application/ports";
import { ReaderId, RoomId } from "@labgate/api/modules/access-control/domain/value-objects";
import { READER_NOT_FOUND } from "@labgate/api/modules/access-control/application/errors";

@CommandHandler(UpdateReaderCommand)
export class UpdateReaderHandler implements ICommandHandler<UpdateReaderCommand> {
  constructor(
    @Inject(READER_REPOSITORY)
    private readonly readerRepository: ReaderRepository
  ) {}

  @Authorize<UpdateReaderCommand>(UpdateReaderPolicy)
  @Transactional(primaryDatabase)
  async execute(command: UpdateReaderCommand) {
    const { readerId, roomId, description, metadata } = command.payload;

    const reader = await this.readerRepository.findById(ReaderId.rehydrate(readerId));

    if (!reader) {
      throw READER_NOT_FOUND.create();
    }

    if (roomId !== undefined) {
      reader.updateRoom(RoomId.rehydrate(roomId));
    }

    if (description !== undefined) {
      reader.updateDescription(description);
    }

    if (metadata !== undefined) {
      reader.updateMetadata(metadata);
    }

    await this.readerRepository.save(reader);

    return {
      id: reader.id.toString(),
      roomId: reader.roomId.toString(),
      updatedAt: reader.updatedAt.toISOString()
    };
  }
}
