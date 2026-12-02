import { z } from "zod";
import { createPaginationQuerySchema, paginatedResponseSchema, ROOM_STATUS } from "@labgate/shared";

const roomSortByEnum = z.enum(["name", "building", "createdAt"]);

export const listAllRoomsQuerySchema = createPaginationQuerySchema({
  sortBy: roomSortByEnum.default("createdAt"),
  status: z.enum([ROOM_STATUS.ACTIVE, ROOM_STATUS.INACTIVE, ROOM_STATUS.MAINTENANCE]).optional()
});

const allRoomItemSchema = z.object({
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

export const listAllRoomsResponseSchema = paginatedResponseSchema(allRoomItemSchema);
