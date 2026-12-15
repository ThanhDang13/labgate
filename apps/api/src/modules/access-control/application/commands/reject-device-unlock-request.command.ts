import { Command } from "@nestjs/cqrs";
import type { DEVICE_UNLOCK_REQUEST_STATUS } from "@labgate/shared";

export class RejectDeviceUnlockRequestCommand extends Command<{
  id: string;
  userId: string;
  status: typeof DEVICE_UNLOCK_REQUEST_STATUS.REJECTED;
  resolvedAt: string;
}> {
  constructor(public readonly payload: { requestId: string; rejectedBy: string }) {
    super();
  }
}
