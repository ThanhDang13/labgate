import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { migrate as drizzleMigrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import {
  adapter,
  type AdapterConnectHandler,
  type ConnectedDb,
  type DbHKT
} from "@yasa/dsl-drizzle";
import type { PgSchema } from "./schema-types";

export interface NodePgConfig {
  readonly url: string;
}

// export interface NodePgHKT extends DbHKT {
//   readonly db: this["schema"] extends infer S extends Record<string, unknown>
//     ? NodePgDatabase<S>
//     : never;
// }
export interface NodePgHKT extends DbHKT {
  readonly db: NodePgDatabase<Extract<this["schema"], Record<string, unknown>>>;
}
export type NodePgDatabaseOf<S extends PgSchema> = NodePgDatabase<S>;

export const connectNodePg: AdapterConnectHandler<
  NodePgConfig,
  PgSchema,
  NodePgDatabase<PgSchema>
> = (config, schema): ConnectedDb<NodePgDatabase<PgSchema>> => {
  const pool = new Pool({
    connectionString: config.url,
    max: 30,
    min: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    keepAlive: true
  });
  const db = drizzle(pool, { schema });

  return {
    db,
    close: async () => {
      await pool.end();
    }
  };
};

export function createNodePgAdapter() {
  return adapter("database.node-pg")
    .config<NodePgConfig>()
    .schema<PgSchema>()
    .db<NodePgHKT>()
    .connect(connectNodePg)
    .migrate(async (config, migrationsFolder) => {
      const pool = new Pool({
        connectionString: config.url,
        max: 1
      });

      try {
        const db = drizzle(pool);
        await drizzleMigrate(db, { migrationsFolder });
      } finally {
        await pool.end();
      }
    })
    .build();
}

export const nodePgAdapter = createNodePgAdapter();
