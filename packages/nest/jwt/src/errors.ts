import { error } from "@yasa/dsl-error";

export const USER_MISSING = error()
  .code("auth.user.missing")
  .category("auth")
  .message("Authentication required: user not found")
  .build();

export const MISSING_AUTHENTICATED_USER = error()
  .code("auth.missing_authenticated_user")
  .category("auth")
  .message("Missing authenticated user")
  .build();
