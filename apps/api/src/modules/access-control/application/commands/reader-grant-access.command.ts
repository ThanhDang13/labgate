import { Command } from "@nestjs/cqrs";
import type { AccessDecision } from "@labgate/shared";

export type ReaderGrantAccessCommandPayload = {
  sessionId: string;
  nonce: string;
  publicKey: string;
  roomId: string;
  deviceId: string;
  deviceSignature: string;
  readerSignature: string;
  timestamp: number;
};

export type ReaderGrantAccessCommandResult = {
  decision: AccessDecision;
  reason: string | null;
  accessLogId: string;
};

export class ReaderGrantAccessCommand extends Command<ReaderGrantAccessCommandResult> {
  constructor(public readonly payload: ReaderGrantAccessCommandPayload) {
    super();
  }
}
