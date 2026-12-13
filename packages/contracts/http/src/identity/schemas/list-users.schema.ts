import { z } from "zod";
import { createPaginationQuerySchema, paginatedResponseSchema } from "@labgate/shared";
import { ROLES } from "@labgate/shared";

const userSortByEnum = z.enum(["createdAt", "fullname", "email"]);

export const listUsersQuerySchema = createPaginationQuerySchema({
  sortBy: userSortByEnum.default("createdAt")
}).extend({
  role: z.enum([ROLES.STUDENT, ROLES.INSTRUCTOR, ROLES.SUPER_ADMIN]).optional(),
  isActive: z.boolean().optional()
});

const userItemSchema = z.object({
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

export const listUsersResponseSchema = paginatedResponseSchema(userItemSchema);
