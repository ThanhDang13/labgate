import { ConfigurableModuleBuilder } from "@nestjs/common";
import type { AnyDrizzleRuntime, DbOf } from "@yasa/dsl-drizzle";
import type {
  DrizzleOrmTransactionalAdapterOptions,
  TransactionalAdapterDrizzleOrm
} from "@nestjs-cls/transactional-adapter-drizzle-orm";

type AnyDrizzleClient = typeof TransactionalAdapterDrizzleOrm extends new (
  options: any
) => TransactionalAdapterDrizzleOrm<infer TClient>
  ? TClient
  : any;

type AdapterOptions<TDb> = [TDb] extends [AnyDrizzleClient]
  ? DrizzleOrmTransactionalAdapterOptions<TDb>
  : DrizzleOrmTransactionalAdapterOptions<any>;

export type DrizzleTransactionsOptions<TRuntime extends AnyDrizzleRuntime = AnyDrizzleRuntime> = {
  readonly enabled?: boolean;
} & Omit<AdapterOptions<DbOf<TRuntime>>, "drizzleInstanceToken">;

export interface DrizzleModuleOptions<TRuntime extends AnyDrizzleRuntime = AnyDrizzleRuntime> {
  readonly runtime: TRuntime;
  readonly transactions?: DrizzleTransactionsOptions<TRuntime>;
}

export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<DrizzleModuleOptions>().setClassMethodName("forRoot").build();
