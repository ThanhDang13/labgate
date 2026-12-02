import { error } from "@yasa/nest-error";

export const USER_ALREADY_EXISTS = error()
  .code("identity.user.already_exists")
  .category("auth")
  .message("User with this email already exists")
  .build();
