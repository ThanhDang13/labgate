import { Global, Module } from "@nestjs/common";
import { TraceModule as NestTraceModule } from "@yasa/nest-trace";
import { noopTrace, otelTrace } from "@labgate/runtime-trace";

@Global()
@Module({
  imports: [
    NestTraceModule.forRoot({
      traceRuntime: otelTrace
    })
  ],
  exports: [NestTraceModule]
})
export class TraceIntegration {}
