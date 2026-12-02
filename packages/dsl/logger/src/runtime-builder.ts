import type { CompileError } from "@yasa/primitives";
import type { TraceRuntime } from "@yasa/dsl-trace";
import type { LogLevel } from "./types";
import { setLogValidation } from "./options";
import { getLogSink, setLogSink, type LogSink } from "./sink";
import type { LoggerRuntime } from "./runtime";

interface LoggerState {
  readonly sink?: LogSink;
  readonly minLevel?: LogLevel;
  readonly validate?: boolean;
  readonly trace?: TraceRuntime;
}

type BuildGuard<TSink extends boolean, Self> = TSink extends true
  ? Self
  : CompileError<"Cannot call .install() - missing .sink()">;

const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  fatal: 4
};

function withTrace(sink: LogSink, trace?: TraceRuntime): LogSink {
  if (!trace) return sink;

  const wrapped: LogSink = (record) => {
    try {
      const context = trace.current();
      if (context.traceId || context.spanId) {
        sink({ ...record, context });
        return;
      }
    } catch {
      // Fall back to logging without trace context.
    }
    sink(record);
  };

  if (sink.isEnabled) wrapped.isEnabled = sink.isEnabled;
  if (sink.close) wrapped.close = sink.close;
  return wrapped;
}

function withMinLevel(sink: LogSink, minLevel?: LogLevel): LogSink {
  if (!minLevel) return sink;

  const minimum = LEVEL_ORDER[minLevel];
  const filtered: LogSink = (record) => {
    if (LEVEL_ORDER[record.level] >= minimum) sink(record);
  };
  filtered.isEnabled = (level) => LEVEL_ORDER[level] >= minimum;
  if (sink.close) filtered.close = sink.close;
  return filtered;
}

export class LoggerBuilder<TSink extends boolean = false> {
  private constructor(private readonly state: LoggerState) {}

  static create(): LoggerBuilder<false> {
    return new LoggerBuilder({});
  }

  sink(sink: LogSink): LoggerBuilder<true> {
    return new LoggerBuilder({ ...this.state, sink });
  }

  minLevel(level: LogLevel): LoggerBuilder<TSink> {
    return new LoggerBuilder({ ...this.state, minLevel: level });
  }

  validate(value = true): LoggerBuilder<TSink> {
    return new LoggerBuilder({ ...this.state, validate: value });
  }

  trace(trace: TraceRuntime): LoggerBuilder<TSink> {
    return new LoggerBuilder({ ...this.state, trace });
  }

  install(this: BuildGuard<TSink, LoggerBuilder<TSink>>): LoggerRuntime {
    const self = this as unknown as LoggerBuilder<true>;
    const baseSink = self.state.sink as LogSink;
    const sink = withMinLevel(withTrace(baseSink, self.state.trace), self.state.minLevel);
    const oldSink = getLogSink();
    oldSink.close?.();
    setLogSink(sink);
    setLogValidation(self.state.validate ?? false);
    return { sink, validate: self.state.validate ?? false };
  }
}

export function logger(): LoggerBuilder<false> {
  return LoggerBuilder.create();
}
