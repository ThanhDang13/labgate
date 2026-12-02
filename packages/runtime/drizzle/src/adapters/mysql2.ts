import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import { migrate as drizzleMigrate } from "drizzle-orm/mysql2/migrator";
import { createConnection, createPool, type Pool } from "mysql2/promise";
import { adapter, type DbHKT, type ConnectedDb } from "@yasa/dsl-drizzle";
import type { MySqlSchema } from "./schema-types";

export interface Mysql2Config {
  readonly url: string;
}

export interface Mysql2HKT extends DbHKT {
  readonly db: MySql2Database<Extract<this["schema"], Record<string, unknown>>>;
}

export type Mysql2DatabaseOf<S extends MySqlSchema> = MySql2Database<S>;

export function connectMysql2<S extends MySqlSchema>(
  config: Mysql2Config,
  schema: S
): ConnectedDb<MySql2Database<S>> {
  const pool = createPool(config.url);
  const db = drizzle(pool, { schema, mode: "default" });

  return {
    db,
    close: async () => {
      await pool.end();
    }
  };
}

export function createMysql2Adapter() {
  return adapter("database.mysql2")
    .config<Mysql2Config>()
    .schema<MySqlSchema>()
    .db<Mysql2HKT>()
    .connect(connectMysql2)
    .migrate(async (config, migrationsFolder) => {
      const connection = await createConnection(config.url);
      try {
        const db = drizzle(connection);
        await drizzleMigrate(db, { migrationsFolder });
      } finally {
        await connection.end();
      }
    })
    .build();
}

export const mysql2Adapter = createMysql2Adapter();

export type Mysql2Client = Pool;
