import { z } from "zod";
import { displayPersonSchema } from "./display-person.schema";

export const listRoomManagersParamsSchema = z.object({
  roomId: z.uuid()
});

export const listRoomManagersResponseSchema = z.array(
  z.object({
    id: z.uuid(),
    instructorId: z.uuid(),
    roomId: z.uuid(),
    assignedBy: z.uuid(),
    instructor: displayPersonSchema.nullable().optional(),
    createdAt: z.iso.datetime()
  })
);
