import { error } from "@yasa/nest-error";

export const INVALID_EMAIL = error()
  .code("identity.invalid_email")
  .category("validation")
  .message("Invalid email format")
  .build();
