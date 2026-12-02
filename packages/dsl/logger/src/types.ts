import type { TraceContext } from "@yasa/dsl-trace";

export const LOG_LEVELS = ["debug", "info", "warn", "error", "fatal"] as const;
export type LogLevel = (typeof LOG_LEVELS)[number];

export interface LogRecord {
  level: LogLevel;
  event: string;
  fields: Record<string, unknown>;
  context?: TraceContext;
}
