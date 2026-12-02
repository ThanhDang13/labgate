import { Command } from "@nestjs/cqrs";

export type CreateReaderSessionCommandPayload = {
  publicKey: string;
  roomId: string;
  timestamp: number;
  signature: string;
};

export type CreateReaderSessionCommandResult = {
  sessionId: string;
  nonce: string;
  expiresAt: string;
};

export class CreateReaderSessionCommand extends Command<CreateReaderSessionCommandResult> {
  constructor(public readonly payload: CreateReaderSessionCommandPayload) {
    super();
  }
}
