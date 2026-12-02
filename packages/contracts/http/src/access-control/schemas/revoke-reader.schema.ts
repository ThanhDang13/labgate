import { z } from "zod";
import { DEVICE_STATUS } from "@labgate/shared";

export const revokeReaderParamsSchema = z.object({
  readerId: z.uuid()
});

export const revokeReaderResponseSchema = z.object({
  id: z.uuid(),
  status: z.enum([DEVICE_STATUS.ACTIVE, DEVICE_STATUS.REVOKED]),
  updatedAt: z.iso.datetime()
});
