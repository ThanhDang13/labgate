import type { LogSink, LogLevel } from "@yasa/dsl-logger";

const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  fatal: 4
};

export interface FilterSinkOptions {
  readonly minLevel: LogLevel;
  readonly sink: LogSink;
}

export function createFilterSink(options: FilterSinkOptions): LogSink {
  const minLevelValue = LEVEL_ORDER[options.minLevel];

  const sink: LogSink = (record) => {
    if (LEVEL_ORDER[record.level] >= minLevelValue) {
      options.sink(record);
    }
  };

  sink.isEnabled = (level: LogLevel) => LEVEL_ORDER[level] >= minLevelValue;

  return sink;
}
