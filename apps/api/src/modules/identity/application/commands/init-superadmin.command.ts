import { Command } from "@nestjs/cqrs";

export type InitSuperadminCommandPayload = {
  email: string;
  fullname: string;
  password: string;
};

export type InitSuperadminCommandResult = {
  accessToken: string;
  refreshToken: string;
};

export class InitSuperadminCommand extends Command<InitSuperadminCommandResult> {
  constructor(public readonly payload: InitSuperadminCommandPayload) {
    super();
  }
}
