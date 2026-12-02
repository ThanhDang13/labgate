import { Command } from "@nestjs/cqrs";
import type { DeviceStatus } from "@labgate/shared";

export type CreateReaderCommandPayload = {
  publicKey: string;
  roomId: string;
  description?: string | null;
  metadata?: Record<string, unknown> | null;
};

export type CreateReaderCommandResult = {
  id: string;
  publicKey: string;
  roomId: string;
  status: DeviceStatus;
  createdAt: string;
};

export class CreateReaderCommand extends Command<CreateReaderCommandResult> {
  constructor(public readonly payload: CreateReaderCommandPayload) {
    super();
  }
}
