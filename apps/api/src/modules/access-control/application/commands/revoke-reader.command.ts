import { Command } from "@nestjs/cqrs";
import type { DeviceStatus } from "@labgate/shared";

export type RevokeReaderCommandPayload = {
  readerId: string;
};

export type RevokeReaderCommandResult = {
  id: string;
  status: DeviceStatus;
  updatedAt: string;
};

export class RevokeReaderCommand extends Command<RevokeReaderCommandResult> {
  constructor(public readonly payload: RevokeReaderCommandPayload) {
    super();
  }
}
