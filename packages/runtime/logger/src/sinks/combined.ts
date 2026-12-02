import { sink, type LogSink, type LogLevel } from "@yasa/dsl-logger";

export interface CombinedSinkOptions {
  readonly sinks: readonly LogSink[];
}

export function createCombinedSink(options: CombinedSinkOptions): LogSink {
  return sink()
    .write((record) => {
      for (const s of options.sinks) {
        try {
          s(record);
        } catch (error) {
          console.error("[runtime-logger] sink error:", error);
        }
      }
    })
    .enabled((level: LogLevel) => options.sinks.some((s) => !s.isEnabled || s.isEnabled(level)))
    .build();
}
