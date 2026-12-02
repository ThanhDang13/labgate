import { Catch, Inject, Injectable } from "@nestjs/common";
import type { ArgumentsHost, ExceptionFilter } from "@nestjs/common";
import { DEFAULT_INTERNAL_ERROR, type ErrorRuntime } from "@yasa/dsl-error";
import { ERROR_RUNTIME } from "./tokens";
import { ErrorHttpMapping } from "./error-http-mapping";
import z from "zod";
import { log } from "@yasa/dsl-logger";

export const FilterFaultLog = log()
  .event("error.filterfault")
  .level("error")
  .fields(
    z.object({
      message: z.string()
    })
  )
  .build();

@Catch()
@Injectable()
export class ErrorExceptionFilter implements ExceptionFilter {
  constructor(@Inject(ERROR_RUNTIME) private readonly runtime: ErrorRuntime) {}

  async catch(exception: unknown, host: ArgumentsHost): Promise<void> {
    if (host.getType() !== "http") throw exception;

    const http = host.switchToHttp();
    const reply = http.getResponse();
    const request = http.getRequest();

    try {
      const error = this.runtime.normalize(exception);
      await this.runtime.handle(error, "transport");

      await reply.status(ErrorHttpMapping.getHttpStatus(error.category)).send({
        error: this.runtime.serialize(error),
        path: request.url,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      // Log the filter failure
      FilterFaultLog.log({
        message: err instanceof Error ? err.message : String(err)
      });

      await reply.status(500).send({
        error: DEFAULT_INTERNAL_ERROR
      });
    }
  }
}
