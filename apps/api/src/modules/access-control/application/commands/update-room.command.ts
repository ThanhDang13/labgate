import { Command } from "@nestjs/cqrs";
import type { RoomStatus } from "@labgate/shared";

export type UpdateRoomCommandPayload = {
  roomId: string;
  name?: string;
  building?: string;
  floor?: number;
  operatingHoursStart?: string | null;
  operatingHoursEnd?: string | null;
  requiresExplicitAccess?: boolean;
};

export type UpdateRoomCommandResult = {
  id: string;
  name: string;
  building: string;
  floor: number;
  status: RoomStatus;
  updatedAt: string;
};

export class UpdateRoomCommand extends Command<UpdateRoomCommandResult> {
  constructor(public readonly payload: UpdateRoomCommandPayload) {
    super();
  }
}
