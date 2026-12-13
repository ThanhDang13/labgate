import { z } from "zod";
import { DEVICE_STATUS } from "@labgate/shared";

export const selfRevokeDeviceSchema = z.object({
  deviceId: z.uuid(),
  /** ISO-8601 timestamp, must match the string embedded in the signature; ±5 min server window */
  timestamp: z.iso.datetime(),
  /** ECDSA P-256 signature over the exact string `${deviceId}:${timestamp}` with the device key */
  signature: z.string().min(1)
});

export const selfRevokeDeviceResponseSchema = z.object({
  id: z.uuid(),
  status: z.enum([DEVICE_STATUS.ACTIVE, DEVICE_STATUS.REVOKED]),
  revokedAt: z.iso.datetime()
});
