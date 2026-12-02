import { Global, Module, type DynamicModule } from "@nestjs/common";
import { ConfigurableModuleClass, type ConfigModuleOptions } from "./config.module-options";
import { CONFIG_ENV } from "./tokens";
import type { ConfigDefinition } from "@yasa/dsl-config";

@Global()
@Module({})
export class ConfigModule extends ConfigurableModuleClass {
  static forRoot(options: ConfigModuleOptions = {}): DynamicModule {
    const env = options.env ?? process.env;
    const dynamicModule = super.forRoot(options);

    return {
      ...dynamicModule,
      providers: [
        ...(dynamicModule.providers ?? []),
        {
          provide: CONFIG_ENV,
          useValue: env
        }
      ],
      exports: [...(dynamicModule.exports ?? []), CONFIG_ENV]
    };
  }

  static forFeature<T>(definition: ConfigDefinition<T>): DynamicModule {
    return {
      module: ConfigModule,
      providers: [
        {
          provide: definition.token,
          useFactory: (env: Record<string, string | undefined>) => {
            definition.load(env);
            return definition.get();
          },
          inject: [CONFIG_ENV]
        }
      ],
      exports: [definition.token]
    };
  }
}
