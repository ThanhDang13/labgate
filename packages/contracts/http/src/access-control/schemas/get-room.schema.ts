import { z } from "zod";
import { ROOM_STATUS } from "@labgate/shared";

export const getRoomParamsSchema = z.object({
  roomId: z.uuid()
});

export const getRoomResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  building: z.string(),
  floor: z.number().int(),
  status: z.enum([ROOM_STATUS.ACTIVE, ROOM_STATUS.INACTIVE, ROOM_STATUS.MAINTENANCE]),
  requiresExplicitAccess: z.boolean(),
  operatingHoursStart: z.string().nullable(),
  operatingHoursEnd: z.string().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime()
});
