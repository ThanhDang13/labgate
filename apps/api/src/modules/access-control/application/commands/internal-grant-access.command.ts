import { Command } from "@nestjs/cqrs";
import type { AccessDecision } from "@labgate/shared";

export type InternalGrantAccessCommandPayload = {
  userId: string;
  deviceId: string;
  roomId: string;
  sessionId: string;
  timestamp: number;
};

export type InternalGrantAccessCommandResult = {
  decision: AccessDecision;
  reason: string | null;
  accessLogId: string;
};

export class InternalGrantAccessCommand extends Command<InternalGrantAccessCommandResult> {
  constructor(public readonly payload: InternalGrantAccessCommandPayload) {
    super();
  }
}
