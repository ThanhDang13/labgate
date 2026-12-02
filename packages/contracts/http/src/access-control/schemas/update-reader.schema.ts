import { z } from "zod";

export const updateReaderParamsSchema = z.object({
  readerId: z.uuid()
});

export const updateReaderRequestSchema = z.object({
  roomId: z.uuid().optional(),
  description: z.string().nullable().optional(),
  metadata: z.record(z.string(), z.unknown()).nullable().optional()
});

export const updateReaderResponseSchema = z.object({
  id: z.uuid(),
  roomId: z.uuid(),
  updatedAt: z.iso.datetime()
});
