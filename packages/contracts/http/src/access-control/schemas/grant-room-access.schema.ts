import { z } from "zod";

export const grantRoomAccessParamsSchema = z.object({
  roomId: z.uuid()
});

export const grantRoomAccessRequestSchema = z.object({
  userId: z.uuid(),
  expiresAt: z.iso.datetime().nullable().optional()
});

export const grantRoomAccessResponseSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  roomId: z.uuid(),
  expiresAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime()
});
