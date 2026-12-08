import { Command } from "@nestjs/cqrs";
import type { Role } from "@labgate/shared";

export type CreateUserCommandPayload = {
  email: string;
  fullname: string;
  password: string;
  role: Role;
  studentId?: string;
  isActive?: boolean;
  canRegisterDevice?: boolean;
};

export type CreateUserCommandResult = {
  id: string;
  email: string;
  fullname: string;
  role: string;
  isActive: boolean;
  canRegisterDevice: boolean;
  studentId?: string;
  createdAt: string;
};

export class CreateUserCommand extends Command<CreateUserCommandResult> {
  constructor(public readonly payload: CreateUserCommandPayload) {
    super();
  }
}
