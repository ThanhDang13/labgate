import type { userIdSchema } from "../schemas/identity";
import type z from "zod";

export type UserId$ = z.infer<typeof userIdSchema>;

import type { ROLES, PASSWORD_RESET_TOKEN_STATUS } from "../constants";

export type Role = (typeof ROLES)[keyof typeof ROLES];
export type PasswordResetTokenStatus = (typeof PASSWORD_RESET_TOKEN_STATUS)[keyof typeof PASSWORD_RESET_TOKEN_STATUS];
