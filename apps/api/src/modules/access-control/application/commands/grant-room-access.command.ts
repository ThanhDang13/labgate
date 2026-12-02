import { Command } from "@nestjs/cqrs";

export type GrantRoomAccessCommandPayload = {
  userId: string;
  roomId: string;
  expiresAt?: string | null;
  grantedBy: string;
};

export type GrantRoomAccessCommandResult = {
  id: string;
  userId: string;
  roomId: string;
  expiresAt: string | null;
  createdAt: string;
};

export class GrantRoomAccessCommand extends Command<GrantRoomAccessCommandResult> {
  constructor(public readonly payload: GrantRoomAccessCommandPayload) {
    super();
  }
}
