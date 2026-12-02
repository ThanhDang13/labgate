import { z } from "zod";
import { log } from "@yasa/dsl-logger";

const errorFields = z.object({
  err: z.unknown()
});

export const BootstrapErrorLog = log()
  .event("error.bootstrap")
  .level("fatal")
  .fields(errorFields)
  .build();

export const ProcessErrorLog = log()
  .event("error.process")
  .level("fatal")
  .fields(errorFields)
  .build();

export const WorkerErrorLog = log()
  .event("error.worker")
  .level("error")
  .fields(errorFields)
  .build();

export const TransportErrorLog = log()
  .event("error.transport")
  .level("error")
  .fields(errorFields)
  .build();

export const ShutdownErrorLog = log()
  .event("error.shutdown")
  .level("error")
  .fields(errorFields)
  .build();

export const HandlerFaultLog = log()
  .event("error.handlerfault")
  .level("error")
  .fields(
    z.object({
      phase: z.string(),
      reason: z.enum(["threw", "timeout"])
    })
  )
  .build();

export const NormalizerFaultLog = log()
  .event("error.normalizerfault")
  .level("warn")
  .fields(
    z.object({
      index: z.number(),
      reason: z.literal("threw")
    })
  )
  .build();
