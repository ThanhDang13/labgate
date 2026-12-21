import { z } from "zod";
import { DEVICE_STATUS } from "@labgate/shared";

export const listReadersResponseSchema = z.array(
  z.object({
    id: z.uuid(),
    publicKey: z.string(),
    roomId: z.uuid(),
    room: z.object({ name: z.string(), building: z.string(), floor: z.number().int() }).nullable().optional(),
    status: z.enum([DEVICE_STATUS.ACTIVE, DEVICE_STATUS.REVOKED]),
    description: z.string().nullable(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime()
  })
);
