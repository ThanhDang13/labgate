import type { DynamicModule } from "@nestjs/common";
import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import type { TraceRuntime } from "@yasa/dsl-trace";
import { TraceGuard } from "./trace.guard";
import { TRACE_RUNTIME } from "./tokens";

export interface TraceModuleOptions {
  traceRuntime: TraceRuntime;
}

@Module({})
export class TraceModule {
  static forRoot(options: TraceModuleOptions): DynamicModule {
    return {
      module: TraceModule,
      providers: [
        {
          provide: TRACE_RUNTIME,
          useValue: options.traceRuntime
        },
        {
          provide: APP_GUARD,
          useClass: TraceGuard
        },
        TraceGuard
      ],
      exports: [TRACE_RUNTIME]
    };
  }
}
