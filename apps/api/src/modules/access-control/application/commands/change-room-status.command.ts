import { Command } from "@nestjs/cqrs";
import type { RoomStatus } from "@labgate/shared";

export type ChangeRoomStatusCommandPayload = {
  roomId: string;
  status: RoomStatus;
};

export type ChangeRoomStatusCommandResult = {
  id: string;
  status: RoomStatus;
  updatedAt: string;
};

export class ChangeRoomStatusCommand extends Command<ChangeRoomStatusCommandResult> {
  constructor(public readonly payload: ChangeRoomStatusCommandPayload) {
    super();
  }
}
