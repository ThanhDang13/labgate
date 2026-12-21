import { z } from "zod";
import { createPaginationQuerySchema, paginatedResponseSchema, ROOM_STATUS } from "@labgate/shared";

const roomSortByEnum = z.enum(["name", "building", "createdAt"]);

export const listRoomsQuerySchema = createPaginationQuerySchema({
  sortBy: roomSortByEnum.default("createdAt")
});

const roomItemSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  building: z.string(),
  floor: z.number().int(),
  status: z.enum([ROOM_STATUS.ACTIVE, ROOM_STATUS.INACTIVE, ROOM_STATUS.MAINTENANCE]),
  managedByMe: z.boolean(),
  requiresExplicitAccess: z.boolean(),
  operatingHoursStart: z.string().nullable(),
  operatingHoursEnd: z.string().nullable()
});

export const listRoomsResponseSchema = paginatedResponseSchema(roomItemSchema);
