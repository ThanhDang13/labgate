import { z } from "zod";
import { createPaginationQuerySchema, paginatedResponseSchema, ROOM_STATUS } from "@labgate/shared";

const roomSortByEnum = z.enum(["name", "building", "createdAt"]);

export const listManagedRoomsQuerySchema = createPaginationQuerySchema({
  sortBy: roomSortByEnum.default("createdAt")
});

const managedRoomItemSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  building: z.string(),
  floor: z.number().int(),
  status: z.enum([ROOM_STATUS.ACTIVE, ROOM_STATUS.INACTIVE, ROOM_STATUS.MAINTENANCE]),
  requiresExplicitAccess: z.boolean(),
  operatingHoursStart: z.string().nullable(),
  operatingHoursEnd: z.string().nullable()
});

export const listManagedRoomsResponseSchema = paginatedResponseSchema(managedRoomItemSchema);
