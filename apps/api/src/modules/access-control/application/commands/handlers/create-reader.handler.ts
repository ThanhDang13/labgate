import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { CreateReaderCommand } from "@labgate/api/modules/access-control/application/commands/create-reader.command";
import { CreateReaderPolicy } from "@labgate/api/modules/access-control/application/policies/create-reader.policy";
import { READER_REPOSITORY } from "@labgate/api/modules/access-control/application/ports";
import type { ReaderRepository } from "@labgate/api/modules/access-control/application/ports";
import { Reader } from "@labgate/api/modules/access-control/domain/entities/reader";
import { PublicKey, RoomId } from "@labgate/api/modules/access-control/domain/value-objects";

@CommandHandler(CreateReaderCommand)
export class CreateReaderHandler implements ICommandHandler<CreateReaderCommand> {
  constructor(
    @Inject(READER_REPOSITORY)
    private readonly readerRepository: ReaderRepository
  ) {}

  @Authorize<CreateReaderCommand>(CreateReaderPolicy)
  @Transactional(primaryDatabase)
  async execute(command: CreateReaderCommand) {
    const { publicKey, roomId, description, metadata } = command.payload;

    const reader = Reader.create({
      publicKey: PublicKey.rehydrate(publicKey),
      roomId: RoomId.rehydrate(roomId),
      description: description ?? null,
      metadata: metadata ?? null
    });

    await this.readerRepository.save(reader);

    return {
      id: reader.id.toString(),
      publicKey: reader.publicKey.toString(),
      roomId: reader.roomId.toString(),
      status: reader.status,
      createdAt: reader.createdAt.toISOString()
    };
  }
}
