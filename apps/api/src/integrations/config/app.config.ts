import { config, env, type InferConfig } from "@yasa/nest-config";
import { LogLevel } from "@yasa/nest-logger";
import { z } from "zod";

export const loggerConfig = config("logger.main")
  .field("level", env("LOG_LEVEL").string().default<LogLevel>("info"))
  .field("pretty", env("LOG_PRETTY").boolean().optional())
  .field("service", env("SERVICE_NAME").string().default("api"))
  .field("nodeEnv", env("NODE_ENV").string().default("development"))
  .derive("isProd", (c) => c.nodeEnv === "production")
  .derive("prettyLog", (c) => c.pretty ?? !c.isProd);

export type LoggerConfig = InferConfig<typeof loggerConfig>;

export const DEFAULT_HOT_PATH_URLS = ["/api/ping", "/api/health", "/api/readyz"] as const;

export const appConfig = config("app.main")
  .field("port", env("PORT").number().default(3000))
  .field(
    "node",
    env("NODE_ENV").zod(z.enum(["development", "production", "test"]).default("development"))
  )
  .field("hotPathUrls", env("APP_HOT_PATH_URLS").string().default(DEFAULT_HOT_PATH_URLS.join(",")))
  .derive("isDev", (c) => c.node === "development")
  .derive("isProd", (c) => c.node === "production")
  .derive("hotPathSet", (c) => {
    const urls = c.hotPathUrls
      .split(",")
      .map((u) => u.trim())
      .filter(Boolean);
    return new Set(urls);
  })
  .field("swagger", env("SWAGGER_ENABLED").boolean().optional())
  .derive("swaggerEnabled", (c) => c.swagger ?? !c.isProd)
  .field("swaggerTitle", env("SWAGGER_TITLE").string().default("labgate API"))
  .field(
    "swaggerDescription",
    env("SWAGGER_DESCRIPTION").string().default("labgate Backend API Documentation")
  )
  .field("swaggerPath", env("SWAGGER_PATH").string().default("api/docs"))
  .field(
    "version",
    env("SERVICE_VERSION")
      .string()
      .default(process.env.npm_package_version ?? "1.0.0")
  );

export type AppConfig = InferConfig<typeof appConfig>;

export const authConfig = config("auth.main")
  .field("refreshTokenExpiresInDays", env("REFRESH_TOKEN_EXPIRES_IN_DAYS").number().default(30));

export type AuthConfig = InferConfig<typeof authConfig>;

export const databaseConfig = config("database.primary")
  .field("user", env("DB_USER").string())
  .field("password", env("DB_PASSWORD").string().secret())
  .field("host", env("DB_HOST").string())
  .field("port", env("DB_PORT").number())
  .field("database", env("DB_NAME").string())
  .derive(
    "url",
    (c) => {
      const { buildPostgresUrl } = require("@labgate/runtime-drizzle");
      return buildPostgresUrl({
        user: c.user,
        password: c.password,
        host: c.host,
        port: c.port,
        database: c.database
      });
    },
    { secret: true }
  );

export type DatabaseConfig = InferConfig<typeof databaseConfig>;

export const otelConfig = config("otel.main")
  .field("endpoint", env("OTEL_EXPORTER_OTLP_ENDPOINT").string().default("http://localhost:4318"))
  .field("serviceName", env("OTEL_SERVICE_NAME").string().default("api"))
  .field("logLevel", env("OTEL_LOG_LEVEL").string().default("info"))
  .field("tracesEnabled", env("OTEL_TRACES_ENABLED").boolean().default(true))
  .field("metricsEnabled", env("OTEL_METRICS_ENABLED").boolean().default(true))
  .field("logsEnabled", env("OTEL_LOGS_ENABLED").boolean().default(false))
  .field("traceSampleRatio", env("OTEL_TRACES_SAMPLER_ARG").number().default(0.1))
  .field("metricExportIntervalMs", env("OTEL_METRIC_EXPORT_INTERVAL").number().default(30_000))
  .field("ignoreUrls", env("OTEL_IGNORE_URLS").string().default(""))
  .derive("ignoreUrlSet", (c) => {
    const combined = new Set(appConfig.get().hotPathSet);
    for (const u of c.ignoreUrls.split(",")) {
      const trimmed = u.trim();
      if (trimmed) combined.add(trimmed);
    }
    return combined;
  })
  .field("disabled", env("OTEL_SDK_DISABLED").boolean().default(false))
  .derive("enabled", (c) => !c.disabled && (c.tracesEnabled || c.metricsEnabled || c.logsEnabled));

export type OtelConfig = InferConfig<typeof otelConfig>;
