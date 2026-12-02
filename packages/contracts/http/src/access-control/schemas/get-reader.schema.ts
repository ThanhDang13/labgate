import { z } from "zod";
import { DEVICE_STATUS } from "@labgate/shared";

export const getReaderParamsSchema = z.object({
  publicKey: z.string()
});

export const getReaderResponseSchema = z.object({
  id: z.uuid(),
  publicKey: z.string(),
  roomId: z.uuid(),
  status: z.enum([DEVICE_STATUS.ACTIVE, DEVICE_STATUS.REVOKED]),
  description: z.string().nullable(),
  metadata: z.record(z.string(), z.unknown()).nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime()
});
