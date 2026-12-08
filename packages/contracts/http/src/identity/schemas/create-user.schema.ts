import { z } from "zod";
import { ROLES } from "@labgate/shared";

export const createUserSchema = z.object({
  email: z.string().email(),
  fullname: z.string().min(1),
  password: z.string().min(8),
  role: z.enum([ROLES.STUDENT, ROLES.INSTRUCTOR, ROLES.SUPER_ADMIN]),
  studentId: z.string().optional(),
  isActive: z.boolean().optional().default(true),
  canRegisterDevice: z.boolean().optional().default(true)
});

export const createUserResponseSchema = z.object({
  id: z.uuid(),
  email: z.string().email(),
  fullname: z.string(),
  role: z.string(),
  isActive: z.boolean(),
  canRegisterDevice: z.boolean(),
  studentId: z.string().optional(),
  createdAt: z.iso.datetime()
});
