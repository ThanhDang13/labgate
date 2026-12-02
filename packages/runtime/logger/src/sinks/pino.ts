import { sink as buildSink, type LogSink, type LogLevel } from "@yasa/dsl-logger";
import pino from "pino";

export interface PinoSinkOptions {
  readonly level?: LogLevel;
  readonly pretty?: boolean;
  readonly base?: Record<string, unknown>;
  readonly logger?: pino.Logger;
  readonly sync?: boolean;
}

const LEVEL_MAP: Record<LogLevel, pino.Level> = {
  debug: "debug",
  info: "info",
  warn: "warn",
  error: "error",
  fatal: "fatal"
};

const PINO_RESERVED_FIELDS = new Set(["level", "time", "pid", "hostname", "msg", "v"]);

export function createPinoSink(options: PinoSinkOptions = {}): LogSink {
  let logger: pino.Logger;

  try {
    if (options.logger) {
      logger = options.logger;
    } else {
      const pinoOptions: pino.LoggerOptions = {
        level: options.level ?? "debug",
        base: options.base ?? undefined,
        timestamp: pino.stdTimeFunctions.isoTime,
        formatters: {
          level: (label) => ({ level: label })
        },
        messageKey: "event",
        serializers: {
          err: (value) => value
        }
      };

      if (options.pretty) {
        logger = pino(
          pinoOptions,
          pino.transport({
            target: "pino-pretty",
            options: {
              colorize: true,
              translateTime: "HH:MM:ss.l",
              ignore: "pid,hostname",
              messageKey: "event",
              singleLine: true
            }
          })
        );
      } else {
        const destination = pino.destination({
          fd: 1,
          sync: options.sync ?? false,
          minLength: 4096
        });
        logger = pino(pinoOptions, destination);
      }
    }
  } catch (err) {
    console.error("[pino-sink] Failed to create logger, falling back to console:", err);
    return createFallbackSink();
  }

  return buildSink()
    .write((record) => {
      try {
        const pinoLevel = LEVEL_MAP[record.level];
        const sanitizedFields: Record<string, unknown> = {};
        const fields = record.fields;

        for (const key in fields) {
          if (Object.prototype.hasOwnProperty.call(fields, key)) {
            const safeKey = PINO_RESERVED_FIELDS.has(key) ? `field_${key}` : key;
            sanitizedFields[safeKey] = fields[key];
          }
        }

        if (record.context) {
          sanitizedFields.trace_id = record.context.traceId;
          sanitizedFields.span_id = record.context.spanId;
        }

        logger[pinoLevel](sanitizedFields, record.event);
      } catch (err) {
        console.error("[pino-sink] Failed to log:", err);
        console.error("[pino-sink] Record:", JSON.stringify(record));
      }
    })
    .enabled((level: LogLevel) => logger.isLevelEnabled(LEVEL_MAP[level]))
    .close(() => logger.flush())
    .build();
}

function createFallbackSink(): LogSink {
  return buildSink()
    .write((record) => {
      try {
        const logEntry = {
          level: record.level,
          time: new Date().toISOString(),
          event: record.event,
          ...record.fields
        };
        console.log(JSON.stringify(logEntry));
      } catch {
        console.error("[pino-sink] Fallback failed, record:", record.event);
      }
    })
    .build();
}
