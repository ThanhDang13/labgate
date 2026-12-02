import type { ConfigDefinition } from "@yasa/dsl-config";
import type { CompileError, Name } from "@yasa/primitives";

export type MaybePromise<T> = T | Promise<T>;

export interface DbHKT {
  readonly schema: unknown;
  readonly db: unknown;
}

export type ApplyDb<H extends DbHKT, S> = (H & { readonly schema: S })["db"];

export interface ConnectedDb<D> {
  readonly db: D;
  readonly close: () => Promise<void>;
}

export type ConnectHandler<C, D> = (config: C, schema: any) => MaybePromise<ConnectedDb<D>>;

export type AdapterConnectHandler<C, S, D> = (config: C, schema: S) => MaybePromise<ConnectedDb<D>>;

export type MigrateHandler<C> = (config: C, migrationsFolder: string) => MaybePromise<void>;

export interface DrizzleAdapter<N extends string, C, K, H extends DbHKT> {
  readonly name: N;
  readonly $config: C;
  readonly $schema: K;
  readonly $db: H;
  readonly connect: AdapterConnectHandler<C, K, ApplyDb<H, K>>;
  readonly migrate?: MigrateHandler<C>;
}

export interface DrizzleRuntime<N extends string, A extends AnyDrizzleAdapter, C, S> {
  readonly name: N;
  readonly token: symbol;
  readonly adapter: A;
  readonly config: ConfigDefinition<C>;
  readonly schema: S;
  readonly migrationsFolder?: string;
  readonly $inferDb: ApplyDb<A["$db"], S>;
  readonly connect: (config: C) => MaybePromise<ConnectedDb<ApplyDb<A["$db"], S>>>;
  readonly migrate: (config: C) => MaybePromise<void>;
}

export type AnyDrizzleRuntime = DrizzleRuntime<string, AnyDrizzleAdapter, any, any>;

export type AnyDrizzleAdapter = DrizzleAdapter<string, any, any, DbHKT>;

export type AdapterConfigOf<A extends AnyDrizzleAdapter> = A extends { readonly $config: infer C }
  ? C
  : never;
export type AdapterSchemaOf<A extends AnyDrizzleAdapter> = A extends { readonly $schema: infer K }
  ? K
  : never;
export type AdapterHKTOf<A extends AnyDrizzleAdapter> = A["$db"] extends infer H extends DbHKT
  ? H
  : never;
export type RuntimeDbOf<A extends { readonly $db: DbHKT }, S> = ApplyDb<A["$db"], S>;

export type DbOf<R extends { readonly $inferDb: any }> = R["$inferDb"];
export type SchemaOf<R extends { readonly schema: any }> = R["schema"];
export type ConfigOf<R extends { readonly config: any }> = R["config"];

export type ConfigValueOf<C extends { get(): unknown }> = ReturnType<C["get"]>;

export type RuntimeName = Name & string;

type Equal<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

export type ParamCheckOf<Expected, Actual, Message extends string> =
  Equal<Actual, Expected> extends true ? unknown : CompileError<Message>;

export type ParamCheck<
  R extends AnyDrizzleRuntime,
  P,
  Message extends string = `Parameter type does not match ${R["name"]}`
> = ParamCheckOf<DbOf<R>, P, Message>;
