import { diag, DiagLogLevel } from "@opentelemetry/api";
import type { DiagLogger } from "@opentelemetry/api";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { HttpInstrumentation } from "@opentelemetry/instrumentation-http";
import { PgInstrumentation } from "@opentelemetry/instrumentation-pg";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { LoggerProvider, BatchLogRecordProcessor } from "@opentelemetry/sdk-logs";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";
import { PeriodicExportingMetricReader } from "@opentelemetry/sdk-metrics";
import { logs } from "@opentelemetry/api-logs";
import { Resource } from "@opentelemetry/resources";
import { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from "@opentelemetry/semantic-conventions";
import { ParentBasedSampler, TraceIdRatioBasedSampler } from "@opentelemetry/sdk-trace-base";

import {
  OTEL_SDK_DEBUG_LOG,
  OTEL_SDK_INFO_LOG,
  OTEL_SDK_WARN_LOG,
  OTEL_SDK_ERROR_LOG,
  OTEL_SDK_VERBOSE_LOG
} from "./integrations/logger/logs/otel-sdk.log";
import { appConfig, otelConfig } from "@labgate/api/integrations/config";

class PinoDiagLogger implements DiagLogger {
  debug(message: string, ...args: unknown[]): void {
    OTEL_SDK_DEBUG_LOG.log({ message, args: args.length > 0 ? args : undefined });
  }
  error(message: string, ...args: unknown[]): void {
    OTEL_SDK_ERROR_LOG.log({ message, args: args.length > 0 ? args : undefined });
  }
  info(message: string, ...args: unknown[]): void {
    OTEL_SDK_INFO_LOG.log({ message, args: args.length > 0 ? args : undefined });
  }
  warn(message: string, ...args: unknown[]): void {
    OTEL_SDK_WARN_LOG.log({ message, args: args.length > 0 ? args : undefined });
  }
  verbose(message: string, ...args: unknown[]): void {
    OTEL_SDK_VERBOSE_LOG.log({ message, args: args.length > 0 ? args : undefined });
  }
}

let sdk: NodeSDK | undefined;
let loggerProvider: LoggerProvider | undefined;

const cfg = otelConfig.get();

const diagLevel = cfg.logLevel === "debug" ? DiagLogLevel.DEBUG : DiagLogLevel.ERROR;
diag.setLogger(new PinoDiagLogger(), diagLevel);

const resource = new Resource({
  [ATTR_SERVICE_NAME]: cfg.serviceName,
  [ATTR_SERVICE_VERSION]: appConfig.get().version
});

if (cfg.logsEnabled) {
  loggerProvider = new LoggerProvider({ resource });
  loggerProvider.addLogRecordProcessor(
    new BatchLogRecordProcessor(new OTLPLogExporter({ url: `${cfg.endpoint}/v1/logs` }), {
      maxQueueSize: 8192,
      maxExportBatchSize: 1024,
      scheduledDelayMillis: 5000
    })
  );
  logs.setGlobalLoggerProvider(loggerProvider);
}

const ignoreUrlSet = cfg.ignoreUrlSet;

sdk = new NodeSDK({
  resource,
  ...(cfg.tracesEnabled
    ? {
        sampler: new ParentBasedSampler({
          root: new TraceIdRatioBasedSampler(cfg.traceSampleRatio)
        }),
        traceExporter: new OTLPTraceExporter({
          url: `${cfg.endpoint}/v1/traces`
        })
      }
    : {}),
  ...(cfg.metricsEnabled
    ? {
        metricReader: new PeriodicExportingMetricReader({
          exporter: new OTLPMetricExporter({ url: `${cfg.endpoint}/v1/metrics` }),
          exportIntervalMillis: cfg.metricExportIntervalMs
        })
      }
    : {}),
  instrumentations: [
    new HttpInstrumentation({
      ignoreIncomingRequestHook: (req) => {
        if (ignoreUrlSet.size === 0 || !req.url) return false;
        const qIndex = req.url.indexOf("?");
        const pathname = qIndex === -1 ? req.url : req.url.slice(0, qIndex);
        return ignoreUrlSet.has(pathname);
      }
    }),
    new PgInstrumentation({
      requireParentSpan: true,
      enhancedDatabaseReporting: false
    })
  ]
});

sdk.start();

export async function shutdownOtel(): Promise<void> {
  if (!sdk && !loggerProvider) return;
  try {
    await Promise.all([sdk?.shutdown(), loggerProvider?.shutdown()]);
    diag.info("OTel SDK shut down successfully");
  } catch (err) {
    diag.error("Error shutting down OTel SDK", err);
  }
}
