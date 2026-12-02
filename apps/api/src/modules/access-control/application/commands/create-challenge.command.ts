import { Command } from "@nestjs/cqrs";

export type CreateChallengeCommandPayload = {
  userId: string; // From JWT
};

export type CreateChallengeCommandResult = {
  challengeId: string;
  nonce: string;
  expiresAt: string;
};

export class CreateChallengeCommand extends Command<CreateChallengeCommandResult> {
  constructor(public readonly payload: CreateChallengeCommandPayload) {
    super();
  }
}
