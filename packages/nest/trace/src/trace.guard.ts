import type { CanActivate, ExecutionContext } from "@nestjs/common";
import { Injectable, Inject } from "@nestjs/common";
import type { TraceRuntime } from "@yasa/dsl-trace";
import { TRACE_RUNTIME } from "./tokens";

interface HttpResponseWithHeader {
  header?: (name: string, value: string) => unknown;
  setHeader?: (name: string, value: string) => unknown;
}

/**
 * Guard that adds x-trace-id header to all HTTP responses.
 * Only adds the header when a valid OpenTelemetry trace context exists.
 */
@Injectable()
export class TraceGuard implements CanActivate {
  constructor(@Inject(TRACE_RUNTIME) private readonly traceRuntime: TraceRuntime) {}

  canActivate(context: ExecutionContext): boolean {
    if (context.getType() !== "http") {
      return true;
    }

    const traceContext = this.traceRuntime.current();
    if (traceContext.traceId) {
      const reply = context.switchToHttp().getResponse<HttpResponseWithHeader>();
      if (typeof reply.header === "function") {
        reply.header("x-trace-id", traceContext.traceId);
      } else if (typeof reply.setHeader === "function") {
        reply.setHeader("x-trace-id", traceContext.traceId);
      }
    }

    return true;
  }
}
