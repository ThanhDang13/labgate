import { ConfigurableModuleBuilder } from "@nestjs/common";
import type { ErrorRuntime } from "@yasa/dsl-error";

export interface ErrorModuleOptions {
  runtime: ErrorRuntime;
}

export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<ErrorModuleOptions>().setClassMethodName("forRoot").build();
