import { ConfigurableModuleBuilder } from "@nestjs/common";
import type { ConfigDefinition } from "@yasa/dsl-config";

export interface ConfigModuleOptions {
  env?: Record<string, string | undefined>;
}

export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<ConfigModuleOptions>()
    .setClassMethodName("forRoot")
    .build();
