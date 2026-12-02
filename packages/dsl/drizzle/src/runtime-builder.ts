import type { ConfigDefinition } from "@yasa/dsl-config";
import { globalSymbol } from "@yasa/primitives";
import type { CompileError } from "@yasa/primitives";
import type {
  AdapterConfigOf,
  AdapterSchemaOf,
  AnyDrizzleAdapter,
  ApplyDb,
  RuntimeDbOf,
  DrizzleRuntime,
  DbHKT
} from "./types";

interface RuntimeState {
  readonly adapter?: AnyDrizzleAdapter;
  readonly config?: ConfigDefinition<any>;
  readonly schema?: unknown;
  readonly migrationsFolder?: string;
}

type MissingParts<A, C, S> =
  | ([A] extends [never] ? ".adapter()" : never)
  | ([C] extends [never] ? ".config()" : never)
  | ([S] extends [never] ? ".schema()" : never);

type BuildGuard<A, C, S, Self> = [MissingParts<A, C, S>] extends [never]
  ? Self
  : CompileError<`Cannot call .build() - missing ${MissingParts<A, C, S>}`>;

export class DrizzleRuntimeBuilder<
  TName extends string,
  TAdapter extends AnyDrizzleAdapter | never = never,
  TConfig = never,
  TSchema = never
> {
  private constructor(
    private readonly name: TName,
    private readonly state: RuntimeState
  ) {}

  static create<const N extends string>(name: N): DrizzleRuntimeBuilder<N> {
    return new DrizzleRuntimeBuilder(name, {});
  }

  adapter<A extends AnyDrizzleAdapter>(adapter: A): DrizzleRuntimeBuilder<TName, A, never, never> {
    return new DrizzleRuntimeBuilder(this.name, {
      ...this.state,
      adapter
    });
  }

  config<C extends AdapterConfigOf<TAdapter>>(
    config: ConfigDefinition<C>
  ): DrizzleRuntimeBuilder<TName, TAdapter, C, TSchema> {
    return new DrizzleRuntimeBuilder(this.name, {
      ...this.state,
      config
    });
  }

  schema<S extends AdapterSchemaOf<TAdapter>>(
    schema: S
  ): DrizzleRuntimeBuilder<TName, TAdapter, TConfig, S> {
    return new DrizzleRuntimeBuilder(this.name, {
      ...this.state,
      schema
    });
  }

  migrations(folder: string): DrizzleRuntimeBuilder<TName, TAdapter, TConfig, TSchema> {
    return new DrizzleRuntimeBuilder(this.name, {
      ...this.state,
      migrationsFolder: folder
    });
  }

  build(
    this: BuildGuard<
      TAdapter,
      TConfig,
      TSchema,
      DrizzleRuntimeBuilder<TName, TAdapter, TConfig, TSchema>
    >
  ): DrizzleRuntime<TName, TAdapter, TConfig, TSchema> {
    const self = this as unknown as DrizzleRuntimeBuilder<TName, TAdapter, TConfig, TSchema>;

    const adapter = self.state.adapter as TAdapter;
    const schema = self.state.schema as TSchema;
    const migrationsFolder = self.state.migrationsFolder;

    return {
      name: self.name,
      token: globalSymbol(`drizzle.${self.name}` as Lowercase<string>),
      adapter,
      config: self.state.config!,
      schema,
      migrationsFolder,
      $inferDb: undefined as never,
      connect: (config: TConfig) => adapter.connect(config, schema) as never,
      migrate: (config: TConfig) => {
        if (adapter.migrate === undefined || migrationsFolder === undefined) {
          return Promise.resolve();
        }
        return adapter.migrate(config, migrationsFolder);
      }
    };
  }
}

export function runtime<const N extends string>(name: N): DrizzleRuntimeBuilder<N> {
  return DrizzleRuntimeBuilder.create(name);
}
