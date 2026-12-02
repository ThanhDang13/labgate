import { traceRuntime } from "@yasa/dsl-trace";
import { trace } from "@opentelemetry/api";

export const noopTrace = traceRuntime().current(() => ({})).build();

/**
 * Create a trace runtime that reads OpenTelemetry active span context.
 * Safe to use even when no OTel SDK is registered (returns empty context).
 */
export const otelTrace = traceRuntime()
  .current(() => {
    try {
      const span = trace.getActiveSpan();
      if (!span) return {};

      const ctx = span.spanContext();
      if (!trace.isSpanContextValid(ctx)) return {};

      return {
        traceId: ctx.traceId,
        spanId: ctx.spanId
      };
    } catch {
      return {};
    }
  })
  .build();
