import * as schema from "@labgate/runtime-drizzle/schemas";
import type { DrizzleDatabaseOf, DrizzleTransactionHostOf } from "@yasa/nest-drizzle";
import {
  createMysql2Adapter,
  createNodePgAdapter,
  createPostgresJsAdapter
} from "@labgate/runtime-drizzle";
import { databaseConfig } from "@labgate/api/integrations/config";
import { runtime } from "@yasa/nest-drizzle";

export const primaryDatabase = runtime("database.primary")
  .adapter(createPostgresJsAdapter())
  .config(databaseConfig)
  .schema(schema)
  .migrations("@labgate/runtime-drizzle/migrations")
  .build();

export type DrizzleDatabase = DrizzleDatabaseOf<typeof primaryDatabase>;

export type PrimaryTransactionHost = DrizzleTransactionHostOf<typeof primaryDatabase>;
