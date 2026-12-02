import { z } from "zod";
import { ACCESS_DECISION } from "@labgate/shared";

export const readerGrantAccessRequestSchema = z.object({
  sessionId: z.uuid(),
  nonce: z.string().min(1),
  publicKey: z.string().min(1),
  roomId: z.uuid(),
  deviceId: z.uuid(),
  deviceSignature: z.string().min(1),
  readerSignature: z.string().min(1),
  timestamp: z.number().int().positive()
});

export const readerGrantAccessResponseSchema = z.object({
  decision: z.enum([ACCESS_DECISION.GRANTED, ACCESS_DECISION.DENIED]),
  reason: z.string().nullable(),
  accessLogId: z.uuid()
});
