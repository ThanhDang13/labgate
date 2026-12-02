import { z } from "zod";

export const logoutSchema = z.object({
  refreshToken: z.string()
});

export const logoutResponseSchema = z.object({
  success: z.boolean()
});
