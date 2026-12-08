import { Command } from "@nestjs/cqrs";

export type ChangePasswordCommandPayload = {
  userId: string;
  newPassword: string;
};

export type ChangePasswordCommandResult = {
  success: boolean;
  message: string;
};

export class ChangePasswordCommand extends Command<ChangePasswordCommandResult> {
  constructor(public readonly payload: ChangePasswordCommandPayload) {
    super();
  }
}
