import { log } from "@yasa/dsl-logger";
import { z } from "zod";

const baseFields = z.object({
  message: z.string(),
  args: z.array(z.unknown()).optional()
});

export const OTEL_SDK_DEBUG_LOG = log()
  .event("otel.sdk.debug")
  .level("debug")
  .fields(baseFields)
  .build();

export const OTEL_SDK_INFO_LOG = log()
  .event("otel.sdk.info")
  .level("info")
  .fields(baseFields)
  .build();

export const OTEL_SDK_WARN_LOG = log()
  .event("otel.sdk.warn")
  .level("warn")
  .fields(baseFields)
  .build();

export const OTEL_SDK_ERROR_LOG = log()
  .event("otel.sdk.error")
  .level("error")
  .fields(baseFields)
  .build();

export const OTEL_SDK_VERBOSE_LOG = log()
  .event("otel.sdk.verbose")
  .level("debug")
  .fields(baseFields)
  .build();
