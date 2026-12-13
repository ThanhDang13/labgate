import { z } from "zod";
import { ROLES } from "@labgate/shared";

const roleValues = Object.values(ROLES);

export const getCurrentUserResponseSchema = z.object({
  id: z.string(),
  roles: z.array(z.enum(roleValues as [string, ...string[]])),
  email: z.string().email(),
  fullname: z.string(),
  studentId: z.string().optional()
});
