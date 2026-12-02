import { expectTypeOf } from "vitest";
import type { LogLevel, LogRecord } from "./types";
import type { LogSink } from "./sink";
import { sink } from "./sink-builder";

const record: LogRecord = {
  level: "info",
  event: "test.event",
  fields: {}
};

const missingWriter = sink();
// @ts-expect-error missing .write()
missingWriter.build();

const output: LogRecord[] = [];
const enabled = (level: LogLevel) => level !== "debug";
const result = sink()
  .write((value) => output.push(value))
  .enabled(enabled)
  .build();

expectTypeOf(result).toEqualTypeOf<LogSink>();
result(record);
