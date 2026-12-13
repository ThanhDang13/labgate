import { Command } from "@nestjs/cqrs";
import type { DeviceUnlockRequestStatus } from "@labgate/shared";

export type ApproveDeviceUnlockRequestCommandPayload = {
  requestId: string;
  approvedBy: string; // From JWT
};

export type ApproveDeviceUnlockRequestCommandResult = {
  id: string;
  userId: string;
  status: DeviceUnlockRequestStatus;
  resolvedAt: string;
};

export class ApproveDeviceUnlockRequestCommand
  extends Command<ApproveDeviceUnlockRequestCommandResult>
{
  constructor(public readonly payload: ApproveDeviceUnlockRequestCommandPayload) {
    super();
  }
}
