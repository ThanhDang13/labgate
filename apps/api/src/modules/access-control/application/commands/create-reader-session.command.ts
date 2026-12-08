import { Command } from "@nestjs/cqrs";

export type CreateReaderSessionCommandPayload = {
  publicKey: string;
  timestamp: number;
  signature: string;
};

export type CreateReaderSessionCommandResult = {
  sessionId: string;
  nonce: string;
  roomId: string;  // Backend returns roomId (looked up from reader)
  expiresAt: string;
};

export class CreateReaderSessionCommand extends Command<CreateReaderSessionCommandResult> {
  constructor(public readonly payload: CreateReaderSessionCommandPayload) {
    super();
  }
}
