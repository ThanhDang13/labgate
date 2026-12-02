import { expectTypeOf } from "vitest";
import type { ConfigDefinition } from "@yasa/dsl-config";
import { adapter } from "./adapter-builder";
import type { ConnectedDb, DbHKT, DbOf } from "./types";

type TestConfig = { readonly url: string };
type TestSchema = { readonly users: { readonly kind: "table" } };
type TestDb = { readonly schema: TestSchema };

interface TestHKT extends DbHKT {
  readonly db: TestDb;
}

const connect = (
  config: TestConfig,
): ConnectedDb<TestDb> => ({
  db: { schema: {} as TestSchema },
  close: async () => undefined,
});

const postgres = adapter("database.postgres")
  .config<TestConfig>()
  .schema<TestSchema>()
  .db<TestHKT>()
  .connect(connect)
  .build();

expectTypeOf(postgres.name).toEqualTypeOf<"database.postgres">();
expectTypeOf(postgres.connect).parameter(0).toEqualTypeOf<TestConfig>();
expectTypeOf(postgres.$config).toEqualTypeOf<TestConfig>();
expectTypeOf(postgres.$schema).toEqualTypeOf<TestSchema>();

const withoutConnect = adapter("database.incomplete")
  .config<TestConfig>()
  .schema<TestSchema>()
  .db<TestHKT>();

// @ts-expect-error an adapter cannot be built before .connect()
withoutConnect.build();

adapter("database.invalid")
  .config<TestConfig>()
  .schema<TestSchema>()
  .db<TestHKT>()
  .connect((_config: TestConfig) => connect({ url: "" }));

void ({} as ConfigDefinition<TestConfig>);
