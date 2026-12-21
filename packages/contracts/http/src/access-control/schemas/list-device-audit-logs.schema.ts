import { z } from "zod";
import { displayPersonSchema } from "./display-person.schema";
import { createPaginationQuerySchema, paginatedResponseSchema } from "@labgate/shared";

const deviceAuditLogSortByEnum = z.enum(["timestamp", "event", "createdAt"]);

export const listDeviceAuditLogsQuerySchema = createPaginationQuerySchema({
  sortBy: deviceAuditLogSortByEnum.default("timestamp")
}).extend({
  deviceId: z.uuid().optional(),
  userId: z.uuid().optional(),
  userSearch: z.string().trim().min(1).max(120).optional()
});

const deviceAuditLogItemSchema = z.object({
  id: z.string(),
  deviceId: z.string(),
  userId: z.string(),
  event: z.string(),
  performedBy: z.string(),
  user: displayPersonSchema.nullable().optional(),
  actor: displayPersonSchema.nullable().optional(),
  metadata: z.record(z.string(), z.json()).nullable(),
  timestamp: z.string(),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const listDeviceAuditLogsResponseSchema = paginatedResponseSchema(deviceAuditLogItemSchema).extend({
  appliedUserSearch: z.string().optional()
});
