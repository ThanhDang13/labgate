import {
  Global,
  Injectable,
  Module,
  OnApplicationShutdown,
  type DynamicModule,
  type Provider
} from "@nestjs/common";
import { ConfigModule } from "@yasa/nest-config";
import { ClsModule } from "nestjs-cls";
import { ClsPluginTransactional } from "@nestjs-cls/transactional";
import { TransactionalAdapterDrizzleOrm } from "@nestjs-cls/transactional-adapter-drizzle-orm";
import type { AnyDrizzleRuntime, ConnectedDb } from "@yasa/dsl-drizzle";
import { ConfigurableModuleClass, type DrizzleModuleOptions } from "./drizzle.module-options";

function createTransactionalModule<TRuntime extends AnyDrizzleRuntime>(
  runtime: TRuntime,
  options: DrizzleModuleOptions<TRuntime>["transactions"]
): DynamicModule | undefined {
  if (options?.enabled === false) return undefined;

  return ClsModule.registerPlugins([
    new ClsPluginTransactional({
      connectionName: runtime.name,
      imports: [DrizzleModule],
      adapter: new TransactionalAdapterDrizzleOrm({
        drizzleInstanceToken: runtime.token,
        transactionMode: options?.transactionMode,
        ...(options?.defaultTxOptions ? { defaultTxOptions: options.defaultTxOptions } : {})
      })
    })
  ]);
}

const connections = new Set<ConnectedDb<unknown>>();

@Injectable()
class DrizzleShutdown implements OnApplicationShutdown {
  async onApplicationShutdown(): Promise<void> {
    const activeConnections = [...connections];
    connections.clear();
    await Promise.all(activeConnections.map((connection) => connection.close()));
  }
}

@Global()
@Module({})
export class DrizzleModule extends ConfigurableModuleClass {
  static forRoot<TRuntime extends AnyDrizzleRuntime>(
    options: DrizzleModuleOptions<TRuntime>
  ): DynamicModule {
    const runtime = options.runtime;

    const databaseProvider: Provider = {
      provide: runtime.token,
      inject: [runtime.config.token],
      useFactory: async (config: unknown) => {
        const connection = await runtime.connect(config);
        connections.add(connection);
        return connection.db;
      }
    };

    const transactionalModule = createTransactionalModule(runtime, options.transactions);

    return {
      module: DrizzleModule,
      imports: [
        ConfigModule.forFeature(runtime.config),
        ...(transactionalModule ? [transactionalModule] : [])
      ],
      providers: [databaseProvider, DrizzleShutdown],
      exports: [runtime.token]
    };
  }
}
