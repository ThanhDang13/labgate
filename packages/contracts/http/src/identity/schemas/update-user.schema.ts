import { z } from "zod";
import { ROLES } from "@labgate/shared";

export const updateUserSchema = z.object({
  fullname: z.string().min(1).optional(),
  role: z.enum([ROLES.STUDENT, ROLES.INSTRUCTOR, ROLES.SUPER_ADMIN]).optional(),
  isActive: z.boolean().optional(),
  canRegisterDevice: z.boolean().optional()
});

export const updateUserResponseSchema = z.object({
  id: z.uuid(),
  email: z.string().email(),
  fullname: z.string(),
  role: z.string(),
  isActive: z.boolean(),
  canRegisterDevice: z.boolean(),
  updatedAt: z.iso.datetime()
});
