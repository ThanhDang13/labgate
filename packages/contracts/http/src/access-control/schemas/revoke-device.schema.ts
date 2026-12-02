import { z } from "zod";

export const revokeDeviceParamsSchema = z.object({
  deviceId: z.uuid()
});

export const revokeDeviceResponseSchema = z.object({
  id: z.uuid(),
  status: z.string(),
  revokedAt: z.iso.datetime()
});
