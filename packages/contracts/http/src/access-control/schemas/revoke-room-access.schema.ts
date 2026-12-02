import { z } from "zod";

export const revokeRoomAccessParamsSchema = z.object({
  roomId: z.uuid(),
  roomAccessId: z.uuid()
});

export const revokeRoomAccessResponseSchema = z.object({
  success: z.boolean()
});
