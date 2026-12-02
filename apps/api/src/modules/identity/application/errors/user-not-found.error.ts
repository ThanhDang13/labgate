import { error } from "@yasa/nest-error";

export const USER_NOT_FOUND = error()
  .code("identity.user.not_found")
  .category("auth")
  .message("User not found")
  .build();
