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
  roomName: z.string(),
  building: z.string(),
  floor: z.number().int(),
  userId: z.uuid(),
  timestamp: z.iso.datetime(),
  decision: z.string(),
  reason: z.string().nullable(),
  reasonCode: z.string().nullable(),
  createdAt: z.iso.datetime()
});

export const listAccessLogsResponseSchema = paginatedResponseSchema(accessLogItemSchema);
