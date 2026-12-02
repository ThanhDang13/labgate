import {
  bootstrapHandler,
  errorRuntime as builder,
  processHandler,
  shutdownHandler
} from "@labgate/runtime-error";
import { loggerRuntime, createPinoSink } from "@labgate/runtime-logger";
import { noopTrace } from "@labgate/runtime-trace";
import { appConfig, loggerConfig, otelConfig } from "@labgate/api/integrations/config/app.config";
import type { INestApplication } from "@nestjs/common";

type ProcessPhase = "bootstrap" | "process" | "shutdown";

let currentPhase: ProcessPhase = "bootstrap";
let app: INestApplication | null = null;
let isShuttingDown = false;

export function setProcessPhase(phase: ProcessPhase) {
  currentPhase = phase;
}

loggerRuntime
  .sink(
    createPinoSink({
      level: "info",
      pretty: process.env.NODE_ENV !== "production",
      sync: true
    })
  )
  .trace(noopTrace)
  .install();

const errorRuntime = builder
  .handler(bootstrapHandler)
  .handler(processHandler)
  .handler(shutdownHandler)
  .build();

export async function handleError(err: unknown): Promise<void> {
  const outcome = await errorRuntime.handle(errorRuntime.normalize(err), currentPhase);

  if (outcome.action === "exit" || !outcome.handled) {
    process.exit(1);
  }
}

process.on("uncaughtException", (err) => {
  void handleError(err);
});

process.on("unhandledRejection", (reason) => {
  void handleError(reason);
});

const onShutdownSignal = () => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  setProcessPhase("shutdown");

  setTimeout(() => {
    process.exit(1);
  }, 25_000).unref();
};

process.on("SIGTERM", onShutdownSignal);
process.on("SIGINT", onShutdownSignal);

async function start() {
  try {
    appConfig.load(process.env);
    loggerConfig.load(process.env);
    otelConfig.load(process.env);

    if (otelConfig.get().enabled) {
      await import("./instrumentation.js");
    }

    const { bootstrap } = await import("./bootstrap.js");
    app = await bootstrap();
    setProcessPhase("process");
  } catch (err) {
    if (app) {
      await app.flushLogs();
    }
    await handleError(err);
  }
}

void start();
