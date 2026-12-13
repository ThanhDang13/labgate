import { z } from "zod";
import {
  createPaginationQuerySchema,
  paginatedResponseSchema,
  DEVICE_UNLOCK_REQUEST_STATUS,
  type DeviceUnlockRequestStatus
} from "@labgate/shared";

const unlockRequestStatusValues = Object.values(DEVICE_UNLOCK_REQUEST_STATUS) as [
  DeviceUnlockRequestStatus,
  ...DeviceUnlockRequestStatus[]
];

export const listDeviceUnlockRequestsQuerySchema = createPaginationQuerySchema({}).extend({
  status: z.enum(unlockRequestStatusValues).optional()
});

export const deviceUnlockRequestItemSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  userEmail: z.string().email(),
  userFullname: z.string(),
  status: z.enum(unlockRequestStatusValues),
  reason: z.string().nullable(),
  requestedAt: z.iso.datetime(),
  resolvedAt: z.iso.datetime().nullable(),
  resolvedBy: z.uuid().nullable()
});

export const listDeviceUnlockRequestsResponseSchema = paginatedResponseSchema(
  deviceUnlockRequestItemSchema
);
