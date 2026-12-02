import { expectTypeOf } from "vitest";
import type { TraceRuntime } from "@yasa/dsl-trace";
import type { LogSink } from "./sink";
import type { LoggerRuntime } from "./runtime";
import { logger } from "./runtime-builder";

const sink: LogSink = () => undefined;
const trace: TraceRuntime = { current: () => ({}) };

const missingSink = logger();
// @ts-expect-error missing .sink()
missingSink.install();

const runtime = logger()
  .sink(sink)
  .minLevel("info")
  .validate()
  .trace(trace)
  .install();

expectTypeOf(runtime).toEqualTypeOf<LoggerRuntime>();
