import { log } from "@yasa/nest-logger";
import { z } from "zod";

export const APP_STARTED = log()
  .event("app.started")
  .level("info")
  .fields(
    z.object({
      url: z.string(),
      docsUrl: z.string().optional()
    })
  )
  .build();
