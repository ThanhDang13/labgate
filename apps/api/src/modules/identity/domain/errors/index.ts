import { error } from "@yasa/nest-error";

export const PASSWORD_RESET_TOKEN_NOT_FOUND = error()
  .code("identity.domain.password_reset_token_not_found")
  .category("not_found")
  .message("Password reset token not found")
  .build();

export const PASSWORD_RESET_TOKEN_EXPIRED = error()
  .code("identity.domain.password_reset_token_expired")
  .category("validation")
  .message("Password reset token has expired")
  .build();

export const PASSWORD_RESET_TOKEN_INVALID = error()
  .code("identity.domain.password_reset_token_invalid")
  .category("validation")
  .message("Password reset token is invalid")
  .build();

export const PASSWORD_RESET_TOKEN_ALREADY_USED = error()
  .code("identity.domain.password_reset_token_already_used")
  .category("validation")
  .message("Password reset token has already been used")
  .build();

export const INVALID_OTP_CODE = error()
  .code("identity.domain.invalid_otp_code")
  .category("validation")
  .message("Invalid OTP code")
  .build();

export const MAX_OTP_ATTEMPTS_EXCEEDED = error()
  .code("identity.domain.max_otp_attempts_exceeded")
  .category("validation")
  .message("Maximum OTP verification attempts exceeded")
  .build();
