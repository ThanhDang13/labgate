import { expectTypeOf } from "vitest";
import { adapter } from "./adapter-builder";
import { runtime } from "./runtime-builder";
import type { ConnectedDb, DbOf, DbHKT, SchemaOf } from "./types";

type Config = { readonly url: string };
type Schema = { readonly users: { readonly kind: "table" } };
type Database = { readonly schema: Schema };
interface HKT extends DbHKT {
  readonly db: Database;
}

const config = {
  get: () => ({ url: "postgres://localhost/app" }),
  token: Symbol("database.primary"),
  name: "database.primary" as const,
  secrets: [],
  load: () => undefined,
  safeLoad: () => ({ ok: true as const, value: { url: "postgres://localhost/app" } })
} as const;

const databaseAdapter = adapter("database.postgres")
  .config<Config>()
  .schema<Schema>()
  .db<HKT>()
  .connect((_config): ConnectedDb<Database> => ({
    db: { schema: {} as Schema },
    close: async () => undefined
  }))
  .build();

const dbSchema = {
  users: { kind: "table" as const }
};

const database = runtime("database.primary")
  .adapter(databaseAdapter)
  .config(config)
  .schema(dbSchema)
  .migrations("./drizzle")
  .build();

expectTypeOf(database.name).toEqualTypeOf<"database.primary">();
expectTypeOf(database.schema).toEqualTypeOf<typeof dbSchema>();
expectTypeOf<SchemaOf<typeof database>>().toEqualTypeOf<typeof dbSchema>();
expectTypeOf<DbOf<typeof database>>().toEqualTypeOf<Database>();

void ({} as Database); // adapter HKT result is checked by concrete adapters

runtime("database.invalid-config")
  .adapter(databaseAdapter)
  .config({
    ...config,
    // @ts-expect-error config value is missing the required url
    get: () => ({ missing: true })
  })
  .schema(dbSchema);

runtime("database.invalid-schema")
  .adapter(databaseAdapter)
  .config(config)
  // @ts-expect-error schema must satisfy the adapter schema constraint
  .schema({ users: "not-a-table" });

// @ts-expect-error cannot build before adapter, config, and schema
runtime("database.incomplete").build();
