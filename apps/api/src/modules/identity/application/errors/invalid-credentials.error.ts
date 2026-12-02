import { error } from "@yasa/nest-error";
import { z } from "zod";

export const INVALID_CREDENTIALS = error()
  .code("identity.invalid_credentials")
  .category("auth")
  .params(z.object({ email: z.string().optional() }))
  .message((p) => (p.email ? `Invalid credentials for ${p.email}` : "Invalid email or password"))
  .build();
