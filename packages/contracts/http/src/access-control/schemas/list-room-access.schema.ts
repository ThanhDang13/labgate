import { z } from "zod";
import { displayPersonSchema } from "./display-person.schema";

export const listRoomAccessParamsSchema = z.object({
  roomId: z.uuid()
});

export const listRoomAccessResponseSchema = z.array(
  z.object({
    id: z.uuid(),
    userId: z.uuid(),
    roomId: z.uuid(),
    grantedBy: z.uuid(),
    grantee: displayPersonSchema.nullable().optional(),
    grantor: displayPersonSchema.nullable().optional(),
    expiresAt: z.iso.datetime().nullable(),
    createdAt: z.iso.datetime()
  })
);
