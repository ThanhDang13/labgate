import { z } from "zod";
import { createPaginationQuerySchema, paginatedResponseSchema } from "@labgate/shared";

const accessLogSortByEnum = z.enum(["timestamp", "decision", "createdAt"]);

export const listMyAccessLogsQuerySchema = createPaginationQuerySchema({
  sortBy: accessLogSortByEnum.default("timestamp")
}).extend({
  roomId: z.uuid().optional(),
  from: z.iso.datetime().optional(),
  to: z.iso.datetime().optional()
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

export const listMyAccessLogsResponseSchema = paginatedResponseSchema(accessLogItemSchema);
