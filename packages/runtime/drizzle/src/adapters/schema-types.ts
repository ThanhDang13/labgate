import type { AnyPgTable, PgEnum, PgView } from "drizzle-orm/pg-core";
import type { Relations } from "drizzle-orm";
import type { AnyMySqlTable, MySqlView } from "drizzle-orm/mysql-core";

/** Values accepted in a PostgreSQL Drizzle schema object. */
export type PgSchemaEntry = AnyPgTable | PgView | PgEnum<any> | Relations;

export type PgSchema = Record<string, PgSchemaEntry>;

/** Values accepted in a MySQL Drizzle schema object. */
export type MySqlSchemaEntry = AnyMySqlTable | MySqlView | Relations;
export type MySqlSchema = Record<string, MySqlSchemaEntry>;
