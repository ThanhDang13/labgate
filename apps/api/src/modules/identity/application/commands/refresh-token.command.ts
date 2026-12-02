import { Command } from "@nestjs/cqrs";

export type RefreshTokenCommandPayload = {
  refreshToken: string;
};

export type RefreshTokenCommandResult = {
  accessToken: string;
  refreshToken: string;
};

export class RefreshTokenCommand extends Command<RefreshTokenCommandResult> {
  constructor(public readonly payload: RefreshTokenCommandPayload) {
    super();
  }
}
