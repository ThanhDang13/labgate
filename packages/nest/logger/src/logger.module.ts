import { Global, Module } from "@nestjs/common";
import {
  ConfigurableModuleClass,
  MODULE_OPTIONS_TOKEN,
  type LoggerModuleOptions
} from "./logger.module-options";
import { LOGGER_RUNTIME } from "./tokens";
import { NestLoggerAdapter } from "./nest-logger.adapter";

@Global()
@Module({
  providers: [
    {
      provide: LOGGER_RUNTIME,
      useFactory: (o: LoggerModuleOptions) => o.runtime,
      inject: [MODULE_OPTIONS_TOKEN]
    },
    NestLoggerAdapter
  ],
  exports: [LOGGER_RUNTIME, NestLoggerAdapter]
})
export class LoggerModule extends ConfigurableModuleClass {}
