import type { CompileError } from "@yasa/primitives";
import type { TraceContext } from "../types";
import type { TraceRuntime } from "./runtime";

type TraceReader = () => TraceContext;

type BuildGuard<TCurrent extends boolean, Self> = TCurrent extends true
  ? Self
  : CompileError<"Cannot call .build() - missing .current()">;

interface RuntimeState {
  readonly current?: TraceReader;
}

export class TraceRuntimeBuilder<TCurrent extends boolean = false> {
  private constructor(private readonly state: RuntimeState) {}

  static create(): TraceRuntimeBuilder<false> {
    return new TraceRuntimeBuilder({});
  }

  current(reader: TraceReader): TraceRuntimeBuilder<true> {
    return new TraceRuntimeBuilder({ ...this.state, current: reader });
  }

  build(this: BuildGuard<TCurrent, TraceRuntimeBuilder<TCurrent>>): TraceRuntime {
    const self = this as unknown as TraceRuntimeBuilder<true>;
    const current = self.state.current;
    if (!current) {
      throw new Error("Trace runtime requires a current reader");
    }
    return { current };
  }
}

export function traceRuntime(): TraceRuntimeBuilder<false> {
  return TraceRuntimeBuilder.create();
}

export type { TraceReader };
