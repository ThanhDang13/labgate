import { Command } from "@nestjs/cqrs";

export type DeleteUserCommandPayload = {
  userId: string;
};

export type DeleteUserCommandResult = {
  success: boolean;
  message: string;
};

export class DeleteUserCommand extends Command<DeleteUserCommandResult> {
  constructor(public readonly payload: DeleteUserCommandPayload) {
    super();
  }
}
