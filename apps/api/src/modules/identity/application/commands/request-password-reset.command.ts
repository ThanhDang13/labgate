import { Command } from "@nestjs/cqrs";

export type RequestPasswordResetPayload = {
  usernameOrEmail: string;
};

export type RequestPasswordResetResult = {
  message: string;
};

export class RequestPasswordResetCommand extends Command<RequestPasswordResetResult> {
  constructor(public readonly payload: RequestPasswordResetPayload) {
    super();
  }
}
