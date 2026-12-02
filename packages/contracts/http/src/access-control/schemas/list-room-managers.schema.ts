import { z } from "zod";

export const listRoomManagersParamsSchema = z.object({
  roomId: z.uuid()
});

export const listRoomManagersResponseSchema = z.array(
  z.object({
    id: z.uuid(),
    instructorId: z.uuid(),
    roomId: z.uuid(),
    assignedBy: z.uuid(),
    createdAt: z.iso.datetime()
  })
);
