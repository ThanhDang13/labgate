import { z } from "zod";

export const requestPasswordResetSchema = z.object({
  usernameOrEmail: z.string().min(1, "Username or email is required")
});

export const requestPasswordResetResponseSchema = z.object({
  message: z.string()
});
