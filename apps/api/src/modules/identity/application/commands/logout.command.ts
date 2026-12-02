import { Command } from "@nestjs/cqrs";

export type LogoutCommandPayload = {
  refreshToken: string;
};

export type LogoutCommandResult = {
  success: boolean;
};

export class LogoutCommand extends Command<LogoutCommandResult> {
  constructor(public readonly payload: LogoutCommandPayload) {
    super();
  }
}
