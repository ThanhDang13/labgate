import type { LogSink } from "./sink";

export interface LoggerRuntime {
  sink: LogSink;
  validate?: boolean;
}
