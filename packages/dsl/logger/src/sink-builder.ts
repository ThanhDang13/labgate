import type { CompileError } from "@yasa/primitives";
import type { LogLevel, LogRecord } from "./types";
import type { LogSink } from "./sink";

type SinkWriter = (record: LogRecord) => void;
type SinkEnabled = (level: LogLevel) => boolean;
type SinkClose = () => void;

interface SinkState {
  readonly write?: SinkWriter;
  readonly enabled?: SinkEnabled;
  readonly close?: SinkClose;
}

type BuildGuard<TWrite extends boolean, Self> = TWrite extends true
  ? Self
  : CompileError<"Cannot call .build() - missing .write()">;

export class SinkBuilder<TWrite extends boolean = false> {
  private constructor(private readonly state: SinkState) {}

  static create(): SinkBuilder<false> {
    return new SinkBuilder({});
  }

  write(callback: SinkWriter): SinkBuilder<true> {
    return new SinkBuilder({ ...this.state, write: callback });
  }

  enabled(callback: SinkEnabled): SinkBuilder<TWrite> {
    return new SinkBuilder({ ...this.state, enabled: callback });
  }

  close(callback: SinkClose): SinkBuilder<TWrite> {
    return new SinkBuilder({ ...this.state, close: callback });
  }

  build(this: BuildGuard<TWrite, SinkBuilder<TWrite>>): LogSink {
    const self = this as unknown as SinkBuilder<true>;
    const write = self.state.write as SinkWriter;
    const sink: LogSink = (record) => write(record);
    if (self.state.enabled) sink.isEnabled = self.state.enabled;
    if (self.state.close) sink.close = self.state.close;
    return sink;
  }
}

export function sink(): SinkBuilder<false> {
  return SinkBuilder.create();
}
