import { error } from "@yasa/nest-error";

export const INIT_CLOSED = error()
  .code("identity.init.closed")
  .category("auth")
  .message("System has already been initialized with a superadmin")
  .build();
