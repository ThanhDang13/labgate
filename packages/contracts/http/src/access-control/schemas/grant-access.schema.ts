import { z } from "zod";
import { ACCESS_DECISION } from "@labgate/shared";

export const grantAccessRequestSchema = z.object({
  deviceId: z.uuid(),
  roomId: z.uuid(),
  nonce: z.string(),
  timestamp: z.iso.datetime(),
  signature: z.string()
});

export const grantAccessResponseSchema = z.object({
  decision: z.enum([ACCESS_DECISION.GRANTED, ACCESS_DECISION.DENIED]),
  reason: z.string().nullable(),
  accessLogId: z.uuid()
});
