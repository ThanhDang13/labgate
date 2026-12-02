import { z } from "zod";

export const listRoomAccessParamsSchema = z.object({
  roomId: z.uuid()
});

export const listRoomAccessResponseSchema = z.array(
  z.object({
    id: z.uuid(),
    userId: z.uuid(),
    roomId: z.uuid(),
    grantedBy: z.uuid(),
    expiresAt: z.iso.datetime().nullable(),
    createdAt: z.iso.datetime()
  })
);
