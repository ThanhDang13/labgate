import type { CompileError } from "@yasa/primitives";
import type { AdapterConnectHandler, DbHKT, DrizzleAdapter, MigrateHandler } from "./types";

interface AdapterState {
  readonly connect?: AdapterConnectHandler<any, any, any>;
  readonly migrate?: MigrateHandler<any>;
}

type MissingParts<TConfig, TSchema, TDb extends DbHKT | never, TConnected extends boolean> =
  | ([TConfig] extends [never] ? ".config()" : never)
  | ([TSchema] extends [never] ? ".schema()" : never)
  | ([TDb] extends [never] ? ".db()" : never)
  | (TConnected extends true ? never : ".connect()");

type BuildGuard<TConfig, TSchema, TDb extends DbHKT | never, TConnected extends boolean, Self> = [
  MissingParts<TConfig, TSchema, TDb, TConnected>
] extends [never]
  ? Self
  : CompileError<`Cannot call .build() - missing ${MissingParts<TConfig, TSchema, TDb, TConnected>}`>;

export class DrizzleAdapterBuilder<
  TName extends string,
  TConfig = never,
  TSchema = never,
  TDb extends DbHKT | never = never,
  TConnected extends boolean = false,
  TMigrate extends boolean = false
> {
  private constructor(
    private readonly name: TName,
    private readonly state: AdapterState
  ) {}

  static create<const N extends string>(name: N): DrizzleAdapterBuilder<N> {
    return new DrizzleAdapterBuilder(name, {});
  }

  config<C>(): DrizzleAdapterBuilder<TName, C, TSchema, TDb, TConnected, TMigrate> {
    return new DrizzleAdapterBuilder(this.name, this.state);
  }

  schema<K>(): DrizzleAdapterBuilder<TName, TConfig, K, TDb, TConnected, TMigrate> {
    return new DrizzleAdapterBuilder(this.name, this.state);
  }

  db<H extends DbHKT>(): DrizzleAdapterBuilder<TName, TConfig, TSchema, H, TConnected, TMigrate> {
    return new DrizzleAdapterBuilder(this.name, this.state);
  }

  connect(
    callback: AdapterConnectHandler<
      TConfig,
      TSchema,
      TDb extends DbHKT ? (TDb & { readonly schema: TSchema })["db"] : never
    >
  ): DrizzleAdapterBuilder<TName, TConfig, TSchema, TDb, true, TMigrate> {
    return new DrizzleAdapterBuilder(this.name, {
      ...this.state,
      connect: callback
    });
  }

  migrate(
    callback: MigrateHandler<TConfig>
  ): DrizzleAdapterBuilder<TName, TConfig, TSchema, TDb, TConnected, true> {
    return new DrizzleAdapterBuilder(this.name, {
      ...this.state,
      migrate: callback
    });
  }

  build(
    this: BuildGuard<
      TConfig,
      TSchema,
      TDb,
      TConnected,
      DrizzleAdapterBuilder<TName, TConfig, TSchema, TDb, TConnected, TMigrate>
    >
  ): DrizzleAdapter<TName, TConfig, TSchema, TDb> {
    const self = this as unknown as DrizzleAdapterBuilder<
      TName,
      TConfig,
      TSchema,
      TDb,
      true,
      TMigrate
    >;

    return {
      name: self.name,
      $config: undefined as TConfig,
      $schema: undefined as TSchema,
      $db: undefined as unknown as TDb,
      connect: self.state.connect!,
      migrate: self.state.migrate
    };
  }
}

export function adapter<const N extends string>(name: N): DrizzleAdapterBuilder<N> {
  return DrizzleAdapterBuilder.create(name);
}
