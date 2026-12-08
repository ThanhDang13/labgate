import { z } from "zod";
import { createPaginationQuerySchema, paginatedResponseSchema } from "@labgate/shared";

const accessLogSortByEnum = z.enum(["timestamp", "decision", "createdAt"]);

export const listAccessLogsQuerySchema = createPaginationQuerySchema({
  sortBy: accessLogSortByEnum.default("timestamp")
}).extend({
  roomId: z.uuid().optional(),
  userId: z.uuid().optional()
});

const accessLogItemSchema = z.object({
  id: z.uuid(),
  deviceId: z.uuid(),
  roomId: z.uuid(),
  userId: z.uuid(),
  timestamp: z.iso.datetime(),
  decision: z.string(),
  reason: z.string().nullable(),
  createdAt: z.iso.datetime()
});

export const listAccessLogsResponseSchema = paginatedResponseSchema(accessLogItemSchema);
