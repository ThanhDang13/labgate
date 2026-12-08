import { z } from "zod";

export const verifyOtpAndResetPasswordSchema = z.object({
  usernameOrEmail: z.string().min(1, "Username or email is required"),
  otp: z.string().length(6, "OTP must be 6 digits").regex(/^\d{6}$/, "OTP must be numeric"),
  newPassword: z.string().min(8, "Password must be at least 8 characters")
});

export const verifyOtpAndResetPasswordResponseSchema = z.object({
  message: z.string()
});
