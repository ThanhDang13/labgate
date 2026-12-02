import { Global, Module } from "@nestjs/common";
import { LoggerModule } from "@yasa/nest-logger";
import { loggerRuntime } from "@labgate/api/integrations/logger/logger.runtime";

@Global()
@Module({
  imports: [
    LoggerModule.forRoot({
      runtime: loggerRuntime
    })
  ],
  exports: [LoggerModule]
})
export class LoggerIntegration {}
