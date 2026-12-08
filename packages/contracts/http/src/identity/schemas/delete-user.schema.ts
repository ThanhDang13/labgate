import { z } from "zod";

export const deleteUserResponseSchema = z.object({
  success: z.boolean(),
  message: z.string()
});
