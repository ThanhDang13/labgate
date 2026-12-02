import { Command } from "@nestjs/cqrs";

export type AssignRoomManagerCommandPayload = {
  instructorId: string;
  roomId: string;
  assignedBy: string;
};

export type AssignRoomManagerCommandResult = {
  id: string;
  instructorId: string;
  roomId: string;
  assignedBy: string;
  createdAt: string;
};

export class AssignRoomManagerCommand extends Command<AssignRoomManagerCommandResult> {
  constructor(public readonly payload: AssignRoomManagerCommandPayload) {
    super();
  }
}
