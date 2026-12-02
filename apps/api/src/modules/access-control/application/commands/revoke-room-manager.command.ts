import { Command } from "@nestjs/cqrs";

export type RevokeRoomManagerCommandPayload = {
  roomManagerId: string;
};

export type RevokeRoomManagerCommandResult = {
  success: boolean;
};

export class RevokeRoomManagerCommand extends Command<RevokeRoomManagerCommandResult> {
  constructor(public readonly payload: RevokeRoomManagerCommandPayload) {
    super();
  }
}
