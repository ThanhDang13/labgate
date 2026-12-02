import {
  handler,
  serializer,
  type AppError,
  type ErrorCategory,
  type ErrorHandler,
  type ErrorOutcome
} from "@yasa/dsl-error";
import {
  BootstrapErrorLog,
  TransportErrorLog,
  ShutdownErrorLog,
  WorkerErrorLog,
  ProcessErrorLog
} from "./logs";

const logSerializer = serializer()
  .includeParams(true)
  .includeStack(true)
  .includeCause(true)
  .build();

type ErrorLogDef =
  | typeof BootstrapErrorLog
  | typeof ProcessErrorLog
  | typeof TransportErrorLog
  | typeof ShutdownErrorLog
  | typeof WorkerErrorLog;

function report(log: ErrorLogDef, error: AppError): void {
  log.log({ err: logSerializer.serialize(error) });
}

export const bootstrapHandler = handler("bootstrap")
  .handle((error) => {
    report(BootstrapErrorLog, error);
    return { handled: true, action: "exit" };
  })
  .build();

export const processHandler = handler("process")
  .handle((error) => {
    report(ProcessErrorLog, error);
    return { handled: true, action: "none" };
  })
  .build();

export interface WorkerHandlerOptions {
  readonly retryableCategories?: readonly ErrorCategory[];
}

export function workerHandler(options: WorkerHandlerOptions = {}) {
  const retryable = new Set<ErrorCategory>(options.retryableCategories ?? ["external"]);
  return handler("worker")
    .handle((error) => {
      report(WorkerErrorLog, error);
      return { handled: true, action: retryable.has(error.category) ? "retry" : "none" };
    })
    .build();
}

export const transportHandler = handler("transport")
  .handle((error) => {
    report(TransportErrorLog, error);
    return { handled: true, action: "none" };
  })
  .build();

export const shutdownHandler = handler("shutdown")
  .handle((error) => {
    report(ShutdownErrorLog, error);
    return { handled: true, action: "none" };
  })
  .build();
