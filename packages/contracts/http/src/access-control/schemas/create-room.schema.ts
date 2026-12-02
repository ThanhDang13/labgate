import { z } from "zod";
import { ROOM_STATUS, timeOfDaySchema } from "@labgate/shared";

export const createRoomRequestSchema = z.object({
  name: z.string().min(1).max(255),
  building: z.string().min(1).max(100),
  floor: z.number().int(),
  operatingHoursStart: timeOfDaySchema.nullable(),
  operatingHoursEnd: timeOfDaySchema.nullable(),
  requiresExplicitAccess: z.boolean()
});

export const createRoomResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  status: z.enum([ROOM_STATUS.ACTIVE, ROOM_STATUS.INACTIVE, ROOM_STATUS.MAINTENANCE]),
  createdAt: z.iso.datetime()
});
