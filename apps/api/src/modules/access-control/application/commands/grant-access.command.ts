import { Command } from "@nestjs/cqrs";
import type { AccessDecision } from "@labgate/shared";

export type GrantAccessCommandPayload = {
  deviceId: string;
  roomId: string;
  nonce: string;
  timestamp: string;
  signature: string;
};

export type GrantAccessCommandResult = {
  decision: AccessDecision;
  reason: string | null;
  accessLogId: string;
};

export class GrantAccessCommand extends Command<GrantAccessCommandResult> {
  constructor(public readonly payload: GrantAccessCommandPayload) {
    super();
  }
}
