import { z } from "zod";
import { DEVICE_UNLOCK_REQUEST_STATUS } from "@labgate/shared";

export const rejectDeviceUnlockRequestParamsSchema = z.object({ requestId: z.uuid() });

export const rejectDeviceUnlockRequestResponseSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  status: z.literal(DEVICE_UNLOCK_REQUEST_STATUS.REJECTED),
  resolvedAt: z.iso.datetime()
});
