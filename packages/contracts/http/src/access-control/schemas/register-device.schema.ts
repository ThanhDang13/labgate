import { z } from "zod";
import { DEVICE_STATUS } from "@labgate/shared";

export const registerDeviceSchema = z.object({
  challengeId: z.string().uuid(),
  publicKey: z.string().min(1),
  signature: z.string().min(1)
});

export const registerDeviceResponseSchema = z.object({
  deviceId: z.string().uuid(),
  status: z.enum([DEVICE_STATUS.ACTIVE, DEVICE_STATUS.REVOKED]),
  registeredAt: z.iso.datetime()
});
