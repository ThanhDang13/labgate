import { z } from "zod";

export const getUserResponseSchema = z.object({
  id: z.uuid(),
  email: z.string().email(),
  fullname: z.string(),
  role: z.string(),
  isActive: z.boolean(),
  canRegisterDevice: z.boolean(),
  studentId: z.string().optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime()
});
