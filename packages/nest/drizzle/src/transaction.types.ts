import type { TransactionHost } from "@nestjs-cls/transactional";
import type { TransactionalAdapterDrizzleOrm } from "@nestjs-cls/transactional-adapter-drizzle-orm";
import type { AnyDrizzleRuntime, DbOf } from "@yasa/dsl-drizzle";

type DrizzleClient = {
  transaction: (...args: any[]) => any;
};

type DrizzleClientOf<R extends AnyDrizzleRuntime> = DbOf<R> extends DrizzleClient ? DbOf<R> : never;

export type DrizzleTransactionAdapter<R extends AnyDrizzleRuntime> = TransactionalAdapterDrizzleOrm<
  DrizzleClientOf<R>
>;

export type DrizzleTransactionHostOf<R extends AnyDrizzleRuntime> = TransactionHost<
  DrizzleTransactionAdapter<R>
>;
