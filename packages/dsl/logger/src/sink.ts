import { clearGlobal, getGlobal, setGlobal } from "@yasa/primitives";
import { LogLevel, LogRecord } from "./types";

export interface LogSink {
  (record: LogRecord): void;
  isEnabled?: (level: LogLevel) => boolean;
  close?: () => void;
}

const SINK = "logger.sink";
let warned = false;

const dropping: LogSink = () => {
  if (warned) return;
  warned = true;
  console.warn("[dsl-logger] no sink set, logs are being dropped");
};

export const setLogSink = (sink: LogSink): void => setGlobal(SINK, sink);
export const resetLogSink = (): void => {
  clearGlobal(SINK);
  warned = false;
};
export const getLogSink = (): LogSink => getGlobal<LogSink>(SINK) ?? dropping;
