import { z } from "zod";

export const changePasswordSchema = z.object({
  newPassword: z.string().min(8)
});

export const changePasswordResponseSchema = z.object({
  success: z.boolean(),
  message: z.string()
});
