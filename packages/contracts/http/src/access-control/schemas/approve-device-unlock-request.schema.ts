import { z } from "zod";
import { DEVICE_UNLOCK_REQUEST_STATUS } from "@labgate/shared";

export const approveDeviceUnlockRequestParamsSchema = z.object({
  requestId: z.uuid()
});

export const approveDeviceUnlockRequestResponseSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  status: z.enum(Object.values(DEVICE_UNLOCK_REQUEST_STATUS) as [string, ...string[]]),
  resolvedAt: z.iso.datetime()
});
