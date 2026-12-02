import { Command } from "@nestjs/cqrs";

export type UpdateReaderCommandPayload = {
  readerId: string;
  roomId?: string;
  description?: string | null;
  metadata?: Record<string, unknown> | null;
};

export type UpdateReaderCommandResult = {
  id: string;
  roomId: string;
  updatedAt: string;
};

export class UpdateReaderCommand extends Command<UpdateReaderCommandResult> {
  constructor(public readonly payload: UpdateReaderCommandPayload) {
    super();
  }
}
