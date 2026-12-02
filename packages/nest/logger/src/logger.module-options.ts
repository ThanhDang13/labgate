import { ConfigurableModuleBuilder } from "@nestjs/common";
import type { LoggerRuntime } from "@yasa/dsl-logger";

export interface LoggerModuleOptions {
  runtime: LoggerRuntime;
}

export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<LoggerModuleOptions>().setClassMethodName("forRoot").build();
