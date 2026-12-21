import { z } from "zod";

export const getMyDeviceResponseSchema = z.object({
  userId: z.uuid(),
  device: z.object({
    deviceId: z.uuid(),
    keyFingerprint: z.string().regex(/^[a-f0-9]{64}$/)
  }).nullable()
});
