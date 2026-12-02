import { Command } from "@nestjs/cqrs";
import type { RoomStatus } from "@labgate/shared";

export type CreateRoomCommandPayload = {
  name: string;
  building: string;
  floor: number;
  operatingHoursStart: string | null;
  operatingHoursEnd: string | null;
  requiresExplicitAccess: boolean;
};

export type CreateRoomCommandResult = {
  id: string;
  name: string;
  status: RoomStatus;
  createdAt: string;
};

export class CreateRoomCommand extends Command<CreateRoomCommandResult> {
  constructor(public readonly payload: CreateRoomCommandPayload) {
    super();
  }
}
