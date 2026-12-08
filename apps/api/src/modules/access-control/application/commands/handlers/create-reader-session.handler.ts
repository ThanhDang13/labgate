import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { CreateReaderSessionCommand } from "@labgate/api/modules/access-control/application/commands/create-reader-session.command";
import {
  READER_REPOSITORY,
  ACCESS_SESSION_REPOSITORY
} from "@labgate/api/modules/access-control/application/ports";
import type {
  ReaderRepository,
  AccessSessionRepository
} from "@labgate/api/modules/access-control/application/ports";
import {
  SIGNATURE_VERIFIER,
  type SignatureVerifier
} from "@labgate/api/modules/access-control/domain/ports";
import { PublicKey, RoomId, Nonce } from "@labgate/api/modules/access-control/domain/value-objects";
import { AccessSession } from "@labgate/api/modules/access-control/domain/entities/access-session";
import { READER_NOT_FOUND } from "@labgate/api/modules/access-control/application/errors";
import { INVALID_SIGNATURE } from "@labgate/api/modules/access-control/domain/errors";
import { randomBytes } from "crypto";

@CommandHandler(CreateReaderSessionCommand)
export class CreateReaderSessionHandler implements ICommandHandler<CreateReaderSessionCommand> {
  constructor(
    @Inject(READER_REPOSITORY)
    private readonly readerRepository: ReaderRepository,
    @Inject(ACCESS_SESSION_REPOSITORY)
    private readonly sessionRepository: AccessSessionRepository,
    @Inject(SIGNATURE_VERIFIER)
    private readonly verifier: SignatureVerifier
  ) {}

  @Transactional(primaryDatabase)
  async execute(command: CreateReaderSessionCommand) {
    const { publicKey, timestamp, signature } = command.payload;

    const reader = await this.readerRepository.findByPublicKey(PublicKey.rehydrate(publicKey));

    if (!reader) {
      throw READER_NOT_FOUND.create();
    }

    if (!reader.isActive()) {
      throw READER_NOT_FOUND.create();
    }

    // Signature only contains timestamp (no roomId)
    const message = `${timestamp}`;
    const isValidSignature = await reader.publicKey.verify(message, signature, this.verifier);

    if (!isValidSignature) {
      throw INVALID_SIGNATURE.create();
    }

    // Get roomId from reader (admin already assigned it)
    const roomId = reader.roomId;

    const nonce = randomBytes(32).toString("hex");
    const timestampDate = new Date(timestamp);

    const session = AccessSession.create({
      readerId: reader.id,
      deviceId: null,
      roomId: roomId,
      nonce: Nonce.rehydrate(nonce),
      timestamp: timestampDate,
      validitySeconds: 30
    });

    await this.sessionRepository.save(session);

    return {
      sessionId: session.id.toString(),
      nonce: session.nonce.toString(),
      roomId: roomId.toString(),  // Return roomId to client
      expiresAt: session.expiresAt.toISOString()
    };
  }
}
