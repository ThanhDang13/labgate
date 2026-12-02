import {
  errorRuntime as builder,
  type ErrorHandler,
  type ErrorNormalizer,
  type ErrorRuntimeBuilder
} from "@yasa/dsl-error";
import { HandlerFaultLog, NormalizerFaultLog } from "./logs";

import { error } from "@yasa/dsl-error";

export const UNKNOWN_ERROR = error()
  .code("runtime.unknown")
  .category("internal")
  .message("Unexpected error")
  .build();

const DEFAULT_TIMEOUT_MS = 5000;

export const errorRuntime = builder()
  .timeout(DEFAULT_TIMEOUT_MS)
  .hooks({
    unknownError: (cause) => UNKNOWN_ERROR.withCause(cause).create(),
    onHandlerFault: (phase, reason) => HandlerFaultLog.log({ phase, reason }),
    onNormalizerFault: (index, reason) => NormalizerFaultLog.log({ index, reason })
  });

export type { ErrorHandler, ErrorNormalizer };
