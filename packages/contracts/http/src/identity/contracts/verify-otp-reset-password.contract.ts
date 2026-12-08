import { contract } from "@yasa/dsl-http";
import {
  verifyOtpAndResetPasswordSchema,
  verifyOtpAndResetPasswordResponseSchema
} from "../schemas/verify-otp-reset-password.schema";

export const verifyOtpAndResetPasswordContract = contract("identity.verify_otp_reset_password")
  .post("/identity/password-reset/verify")
  .version("v1")
  .status(200)
  .summary("Verify OTP and reset password")
  .description("Verify the OTP code and reset the user's password")
  .protected("none")
  .body(verifyOtpAndResetPasswordSchema)
  .response(verifyOtpAndResetPasswordResponseSchema)
  .build();
