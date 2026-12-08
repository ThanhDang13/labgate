import { z } from "zod";

export const createReaderSessionRequestSchema = z.object({
  publicKey: z.string().min(1),
  timestamp: z.number().int().positive(),
  signature: z.string().min(1)
});

export const createReaderSessionResponseSchema = z.object({
  sessionId: z.uuid(),
  nonce: z.string(),
  roomId: z.uuid(),  // Backend returns roomId (looked up from reader)
  expiresAt: z.iso.datetime()
});
