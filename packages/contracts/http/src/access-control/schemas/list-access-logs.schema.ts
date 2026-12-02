import { z } from "zod";

export const listAccessLogsQuerySchema = z.object({
  roomId: z.uuid().optional(),
  userId: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(500).optional(),
  offset: z.coerce.number().int().min(0).optional()
});

export const listAccessLogsResponseSchema = z.array(
  z.object({
    id: z.uuid(),
    deviceId: z.uuid(),
    roomId: z.uuid(),
    userId: z.uuid(),
    timestamp: z.iso.datetime(),
    decision: z.string(),
    reason: z.string().nullable(),
    createdAt: z.iso.datetime()
  })
);
