import { sink, type LogRecord, type LogSink } from "@yasa/dsl-logger";

const ANSI = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  gray: "\x1b[90m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  fatal: "\x1b[1;97;41m"
} as const;

const LEVELS = {
  debug: { label: "DEBUG", color: ANSI.gray },
  info: { label: "INFO ", color: ANSI.green },
  warn: { label: "WARN ", color: ANSI.yellow },
  error: { label: "ERROR", color: ANSI.red },
  fatal: { label: "FATAL", color: ANSI.fatal }
} as const;

export interface ConsoleSinkOptions {
  readonly pretty?: boolean;
  readonly colors?: boolean;
  readonly timestamp?: boolean;
}

const time = () => new Date().toISOString().slice(11, 23);

export function createConsoleSink(options: ConsoleSinkOptions = {}): LogSink {
  const { pretty = true, colors = true, timestamp = true } = options;
  const paint = (code: string, text: string) => (colors ? `${code}${text}${ANSI.reset}` : text);

  const formatFields = (fields: LogRecord["fields"]): string => {
    const keys = Object.keys(fields);
    if (keys.length === 0) return "";
    const body = keys
      .map((k) => `${paint(ANSI.cyan, k)}${paint(ANSI.gray, "=")}${JSON.stringify(fields[k])}`)
      .join(" ");
    return ` ${body}`;
  };

  return sink().write((record) => {
    if (!pretty) {
      console.log(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          level: record.level,
          event: record.event,
          ...record.fields
        })
      );
      return;
    }

    const { label, color } = LEVELS[record.level];
    const ts = timestamp ? `${paint(ANSI.gray, time())} ` : "";
    const level = paint(color, label);
    const event = paint(ANSI.bold, record.event);

    console.log(`${ts}${level} ${event}${formatFields(record.fields)}`);
  }).build();
}
