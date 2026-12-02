import { z } from "zod";
import { DEVICE_STATUS } from "@labgate/shared";

export const createReaderRequestSchema = z.object({
  publicKey: z.string().min(1),
  roomId: z.uuid(),
  description: z.string().nullable().optional(),
  metadata: z.record(z.string(), z.unknown()).nullable().optional()
});

export const createReaderResponseSchema = z.object({
  id: z.uuid(),
  publicKey: z.string(),
  roomId: z.uuid(),
  status: z.enum([DEVICE_STATUS.ACTIVE, DEVICE_STATUS.REVOKED]),
  createdAt: z.iso.datetime()
});
