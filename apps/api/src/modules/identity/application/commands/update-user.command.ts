import { Command } from "@nestjs/cqrs";
import type { Role } from "@labgate/shared";

export type UpdateUserCommandPayload = {
  userId: string;
  fullname?: string;
  role?: Role;
  isActive?: boolean;
  canRegisterDevice?: boolean;
};

export type UpdateUserCommandResult = {
  id: string;
  email: string;
  fullname: string;
  role: string;
  isActive: boolean;
  canRegisterDevice: boolean;
  updatedAt: string;
};

export class UpdateUserCommand extends Command<UpdateUserCommandResult> {
  constructor(public readonly payload: UpdateUserCommandPayload) {
    super();
  }
}
