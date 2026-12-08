import { z } from "zod";
import { createPaginationQuerySchema, paginatedResponseSchema } from "@labgate/shared";

const deviceAuditLogSortByEnum = z.enum(["timestamp", "event", "createdAt"]);

export const listDeviceAuditLogsQuerySchema = createPaginationQuerySchema({
  sortBy: deviceAuditLogSortByEnum.default("timestamp")
}).extend({
  deviceId: z.uuid().optional(),
  userId: z.uuid().optional()
});

const deviceAuditLogItemSchema = z.object({
  id: z.string(),
  deviceId: z.string(),
  userId: z.string(),
  event: z.string(),
  performedBy: z.string(),
  metadata: z.record(z.string(), z.unknown()).nullable(),
  timestamp: z.string(),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const listDeviceAuditLogsResponseSchema = paginatedResponseSchema(deviceAuditLogItemSchema);
