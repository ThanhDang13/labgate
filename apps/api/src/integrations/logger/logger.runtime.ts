import { loggerRuntime as builder, createPinoSink } from "@labgate/runtime-logger";
import { loggerConfig } from "@labgate/api/integrations/config";
import { noopTrace, otelTrace } from "@labgate/runtime-trace";

const cfg = loggerConfig.get();

export const loggerRuntime = builder
  .sink(
    createPinoSink({
      level: cfg.level as "debug" | "info" | "warn" | "error" | "fatal",
      pretty: cfg.prettyLog,
      base: {
        service: cfg.service,
        env: cfg.nodeEnv
      }
    })
  )
  .trace(noopTrace)
  .validate(!cfg.isProd)
  .install();
