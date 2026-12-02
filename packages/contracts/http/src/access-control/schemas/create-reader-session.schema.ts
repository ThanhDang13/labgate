import { z } from "zod";

export const createReaderSessionRequestSchema = z.object({
  publicKey: z.string().min(1),
  roomId: z.uuid(),
  timestamp: z.number().int().positive(),
  signature: z.string().min(1)
});

export const createReaderSessionResponseSchema = z.object({
  sessionId: z.uuid(),
  nonce: z.string(),
  expiresAt: z.iso.datetime()
});
