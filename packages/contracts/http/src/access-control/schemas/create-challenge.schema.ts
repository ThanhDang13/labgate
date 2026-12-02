import { z } from "zod";

export const createChallengeResponseSchema = z.object({
  challengeId: z.string().uuid(),
  nonce: z.string(),
  expiresAt: z.iso.datetime()
});
