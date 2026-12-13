import { z } from "zod";
import { DEVICE_UNLOCK_REQUEST_STATUS } from "@labgate/shared";

export const getMyDeviceUnlockRequestResponseSchema = z.object({
  requestId: z.uuid(),
  status: z.enum(Object.values(DEVICE_UNLOCK_REQUEST_STATUS) as [string, ...string[]]),
  requestedAt: z.iso.datetime(),
  resolvedAt: z.iso.datetime().nullable()
});
