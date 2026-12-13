import { z } from "zod";
import { DEVICE_UNLOCK_REQUEST_STATUS } from "@labgate/shared";

export const requestDeviceUnlockBodySchema = z.object({
  reason: z.string().max(500).optional()
});

export const requestDeviceUnlockResponseSchema = z.object({
  requestId: z.uuid(),
  status: z.enum(Object.values(DEVICE_UNLOCK_REQUEST_STATUS) as [string, ...string[]]),
  createdAt: z.iso.datetime(),
  message: z.string()
});
