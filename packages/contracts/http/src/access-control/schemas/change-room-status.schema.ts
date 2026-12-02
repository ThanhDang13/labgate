import { z } from "zod";
import { ROOM_STATUS } from "@labgate/shared";

export const changeRoomStatusParamsSchema = z.object({
  roomId: z.uuid()
});

export const changeRoomStatusRequestSchema = z.object({
  status: z.enum([ROOM_STATUS.ACTIVE, ROOM_STATUS.INACTIVE, ROOM_STATUS.MAINTENANCE])
});

export const changeRoomStatusResponseSchema = z.object({
  id: z.uuid(),
  status: z.enum([ROOM_STATUS.ACTIVE, ROOM_STATUS.INACTIVE, ROOM_STATUS.MAINTENANCE]),
  updatedAt: z.iso.datetime()
});
