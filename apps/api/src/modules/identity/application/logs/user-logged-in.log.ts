import { log } from "@yasa/nest-logger";
import { z } from "zod";

export const USER_LOGGED_IN = log()
  .event("identity.user.logged_in")
  .level("info")
  .fields(
    z.object({
      userId: z.string(),
      email: z.string()
    })
  )
  .redact("email")
  .build();
