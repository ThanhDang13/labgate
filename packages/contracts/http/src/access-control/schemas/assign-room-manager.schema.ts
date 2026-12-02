import { z } from "zod";

export const assignRoomManagerParamsSchema = z.object({
  roomId: z.uuid()
});

export const assignRoomManagerRequestSchema = z.object({
  instructorId: z.uuid()
});

export const assignRoomManagerResponseSchema = z.object({
  id: z.uuid(),
  instructorId: z.uuid(),
  roomId: z.uuid(),
  assignedBy: z.uuid(),
  createdAt: z.iso.datetime()
});
