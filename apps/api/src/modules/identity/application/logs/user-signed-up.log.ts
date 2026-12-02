import { log } from "@yasa/nest-logger";
import { z } from "zod";

export const USER_SIGNED_UP = log()
  .event("identity.user.signed_up")
  .level("info")
  .fields(
    z.object({
      userId: z.string(),
      email: z.string()
    })
  )
  .build();
