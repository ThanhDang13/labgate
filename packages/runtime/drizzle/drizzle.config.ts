import "tsconfig-paths/register";
import { defineConfig } from "drizzle-kit";

import { config, env } from "@yasa/dsl-config";
import { buildPostgresUrl } from "./src/utils";

export const drizzleKitConfig = config("drizzle.kit.database")
  .field("user", env("DB_USER").string())
  .field("password", env("DB_PASSWORD").string().secret())
  .field("host", env("DB_HOST").string().default("localhost"))
  .field("port", env("DB_PORT").number())
  .field("database", env("DB_NAME").string())
  .derive(
    "url",
    (value) =>
      buildPostgresUrl({
        user: value.user,
        password: value.password,
        host: value.host,
        port: value.port,
        database: value.database
      }),
    { secret: true }
  );

drizzleKitConfig.load(process.env);
const database = drizzleKitConfig.get();

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schemas/index.ts",
  out: "./src/migrations",
  dbCredentials: {
    url: database.url
  },
  migrations: {
    table: "__drizzle_migrations",
    schema: "public"
  },
  verbose: true,
  strict: true
});
