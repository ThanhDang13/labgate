import { log } from "@yasa/nest-logger";
import { z } from "zod";

export const READER_POLICY_DENIED = log()
  .event("access.reader.policy_denied")
  .level("debug")
  .fields(
    z.object({
      accessLogId: z.string(),
      policyName: z.string(),
      policyReason: z.string(),
      failedRules: z.array(z.string()),
      reasonCode: z.string().nullable()
    })
  )
  .build();
