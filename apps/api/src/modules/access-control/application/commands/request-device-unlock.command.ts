import { Command } from "@nestjs/cqrs";
import type { DeviceUnlockRequestStatus } from "@labgate/shared";

export type RequestDeviceUnlockCommandPayload = {
  userId: string; // From JWT
  reason?: string | null; // Self-reported context for admins, optional
};

export type RequestDeviceUnlockCommandResult = {
  requestId: string;
  status: DeviceUnlockRequestStatus;
  createdAt: string;
  message: string;
};

export class RequestDeviceUnlockCommand extends Command<RequestDeviceUnlockCommandResult> {
  constructor(public readonly payload: RequestDeviceUnlockCommandPayload) {
    super();
  }
}
