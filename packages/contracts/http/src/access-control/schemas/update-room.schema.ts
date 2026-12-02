import { z } from "zod";
import { ROOM_STATUS, timeOfDaySchema } from "@labgate/shared";

export const updateRoomParamsSchema = z.object({
  roomId: z.uuid()
});

export const updateRoomRequestSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  building: z.string().min(1).max(100).optional(),
  floor: z.number().int().optional(),
  operatingHoursStart: timeOfDaySchema.nullable().optional(),
  operatingHoursEnd: timeOfDaySchema.nullable().optional(),
  requiresExplicitAccess: z.boolean().optional()
});

export const updateRoomResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  building: z.string(),
  floor: z.number().int(),
  status: z.enum([ROOM_STATUS.ACTIVE, ROOM_STATUS.INACTIVE, ROOM_STATUS.MAINTENANCE]),
  updatedAt: z.iso.datetime()
});
