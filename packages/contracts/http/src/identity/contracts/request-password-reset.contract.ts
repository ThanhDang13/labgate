import { contract } from "@yasa/dsl-http";
import {
  requestPasswordResetSchema,
  requestPasswordResetResponseSchema
} from "../schemas/request-password-reset.schema";

export const requestPasswordResetContract = contract("identity.request_password_reset")
  .post("/identity/password-reset/request")
  .version("v1")
  .status(200)
  .summary("Request password reset OTP")
  .description("Request a password reset OTP code to be sent for the user")
  .protected("none")
  .body(requestPasswordResetSchema)
  .response(requestPasswordResetResponseSchema)
  .build();
