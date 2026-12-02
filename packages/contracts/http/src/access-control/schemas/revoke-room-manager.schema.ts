import { z } from "zod";

export const revokeRoomManagerParamsSchema = z.object({
  roomId: z.uuid(),
  roomManagerId: z.uuid()
});

export const revokeRoomManagerResponseSchema = z.object({
  success: z.boolean()
});
