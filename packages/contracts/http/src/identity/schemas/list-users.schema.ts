import { z } from "zod";
import { ROLES } from "@labgate/shared";

export const listUsersQuerySchema = z.object({
  role: z.enum([ROLES.STUDENT, ROLES.INSTRUCTOR, ROLES.SUPER_ADMIN]).optional(),
  isActive: z.boolean().optional()
});

export const listUsersResponseSchema = z.object({
  users: z.array(
    z.object({
      id: z.uuid(),
      email: z.string().email(),
      fullname: z.string(),
      role: z.string(),
      isActive: z.boolean(),
      studentId: z.string().optional(),
      createdAt: z.iso.datetime()
    })
  )
});
