import { log } from "@yasa/dsl-logger";
import { z } from "zod";

export const NestFrameworkDebugLog = log()
  .event("nest.framework.debug")
  .level("debug")
  .fields(
    z.object({
      message: z.string(),
      context: z.string().optional()
    })
  )
  .build();

export const NestFrameworkWarnLog = log()
  .event("nest.framework.warn")
  .level("warn")
  .fields(
    z.object({
      message: z.string(),
      context: z.string().optional()
    })
  )
  .build();

export const NestFrameworkErrorLog = log()
  .event("nest.framework.error")
  .level("error")
  .fields(
    z.object({
      message: z.string(),
      context: z.string().optional(),
      stack: z.string().optional()
    })
  )
  .build();
