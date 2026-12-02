import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { migrate as drizzleMigrate } from "drizzle-orm/postgres-js/migrator";
import postgres, { type Sql } from "postgres";
import { adapter, type DbHKT, type ConnectedDb } from "@yasa/dsl-drizzle";
import type { PgSchema } from "./schema-types";

export interface PostgresJsConfig {
  readonly url: string;
}

export interface PostgresJsHKT extends DbHKT {
  readonly db: PostgresJsDatabase<Extract<this["schema"], Record<string, unknown>>>;
}

export type PostgresJsDatabaseOf<S extends PgSchema> = PostgresJsDatabase<S>;

export function connectPostgresJs<S extends PgSchema>(
  config: PostgresJsConfig,
  schema: S
): ConnectedDb<PostgresJsDatabase<S>> {
  const client = postgres(config.url, { max: 30 });
  const db = drizzle(client, { schema });

  return {
    db,
    close: async () => {
      await client.end({ timeout: 5 });
    }
  };
}

export function createPostgresJsAdapter() {
  return adapter("database.postgres-js")
    .config<PostgresJsConfig>()
    .schema<PgSchema>()
    .db<PostgresJsHKT>()
    .connect(connectPostgresJs)
    .migrate(async (config, migrationsFolder) => {
      const client = postgres(config.url, { max: 1 });
      try {
        const db = drizzle(client);
        await drizzleMigrate(db, { migrationsFolder });
      } finally {
        await client.end({ timeout: 5 });
      }
    })
    .build();
}

export const postgresJsAdapter = createPostgresJsAdapter();

export type PostgresJsClient = Sql;
