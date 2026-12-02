import { Command } from "@nestjs/cqrs";

export type RevokeRoomAccessCommandPayload = {
  roomAccessId: string;
};

export type RevokeRoomAccessCommandResult = {
  success: boolean;
};

export class RevokeRoomAccessCommand extends Command<RevokeRoomAccessCommandResult> {
  constructor(public readonly payload: RevokeRoomAccessCommandPayload) {
    super();
  }
}
