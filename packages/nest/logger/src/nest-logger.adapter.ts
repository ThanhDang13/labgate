import type { LoggerService } from "@nestjs/common";
import { Injectable } from "@nestjs/common";
import { NestFrameworkDebugLog, NestFrameworkWarnLog, NestFrameworkErrorLog } from "./events";

@Injectable()
export class NestLoggerAdapter implements LoggerService {
  log(message: unknown, context?: string): void {
    NestFrameworkDebugLog.log({ message: this.stringify(message), context });
  }

  error(message: unknown, stack?: unknown, context?: unknown): void {
    // Nest's signature: error(message, stack?, context?)
    const stackStr = typeof stack === "string" ? stack : undefined;
    const contextStr =
      typeof context === "string" ? context : typeof stack === "string" ? undefined : String(stack);

    NestFrameworkErrorLog.log({
      message: this.stringify(message),
      stack: stackStr,
      context: contextStr
    });
  }

  warn(message: unknown, context?: string): void {
    NestFrameworkWarnLog.log({ message: this.stringify(message), context });
  }

  debug(message: unknown, context?: string): void {
    NestFrameworkDebugLog.log({ message: this.stringify(message), context });
  }

  verbose(message: unknown, context?: string): void {
    NestFrameworkDebugLog.log({ message: this.stringify(message), context });
  }

  fatal(message: unknown, context?: string): void {
    NestFrameworkErrorLog.log({ message: this.stringify(message), context });
  }

  private stringify(value: unknown): string {
    try {
      if (typeof value === "string") return value;
      if (value instanceof Error) return value.message;

      // Guard against circular structures
      const seen = new Set();
      return JSON.stringify(value, (_, val) => {
        if (typeof val === "object" && val !== null) {
          if (seen.has(val)) return "[Circular]";
          seen.add(val);
        }
        return val;
      });
    } catch {
      return String(value);
    }
  }
}
