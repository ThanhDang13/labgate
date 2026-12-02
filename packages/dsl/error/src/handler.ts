import type { CompileError } from "@yasa/primitives";
import type { AppError } from "./types";
import type { ErrorHandler, ErrorOutcome, RuntimePhase } from "./runtime";

const NOT_HANDLED: ErrorOutcome = { handled: false, action: "none" };

type HandlerCallback = (error: AppError) => ErrorOutcome | Promise<ErrorOutcome>;
type ErrorFilter = (error: AppError) => boolean;

interface HandlerState<TPhase extends RuntimePhase> {
  readonly phase: TPhase;
  readonly filter?: ErrorFilter;
  readonly callback?: HandlerCallback;
  readonly timeoutMs?: number;
}

type BuildGuard<TCallback extends boolean, Self> = TCallback extends true
  ? Self
  : CompileError<"Cannot call .build() - missing .handle()">;

export class HandlerBuilder<TPhase extends RuntimePhase, TCallback extends boolean = false> {
  private constructor(private readonly state: HandlerState<TPhase>) {}

  static create<TPhase extends RuntimePhase>(phase: TPhase): HandlerBuilder<TPhase, false> {
    return new HandlerBuilder({ phase });
  }

  filter(predicate: ErrorFilter): HandlerBuilder<TPhase, TCallback> {
    return new HandlerBuilder({ ...this.state, filter: predicate });
  }

  handle(callback: HandlerCallback): HandlerBuilder<TPhase, true> {
    return new HandlerBuilder({ ...this.state, callback });
  }

  timeout(ms: number): HandlerBuilder<TPhase, TCallback> {
    return new HandlerBuilder({ ...this.state, timeoutMs: ms });
  }

  build(this: BuildGuard<TCallback, HandlerBuilder<TPhase, TCallback>>): ErrorHandler<TPhase> {
    const self = this as unknown as HandlerBuilder<TPhase, true>;
    const callback = self.state.callback as HandlerCallback;
    const filter = self.state.filter;
    const timeoutMs = self.state.timeoutMs;

    return {
      phase: self.state.phase,
      ...(timeoutMs === undefined ? {} : { timeoutMs }),
      async handle(error) {
        if (filter && !filter(error)) return NOT_HANDLED;

        let timer: ReturnType<typeof setTimeout> | undefined;
        const timeout =
          timeoutMs === undefined
            ? undefined
            : new Promise<ErrorOutcome>((resolve) => {
                timer = setTimeout(() => resolve(NOT_HANDLED), timeoutMs);
              });

        try {
          const result = Promise.resolve().then(() => callback(error));
          return timeout === undefined ? await result : await Promise.race([result, timeout]);
        } catch {
          return NOT_HANDLED;
        } finally {
          if (timer !== undefined) clearTimeout(timer);
        }
      }
    };
  }
}

export function handler<TPhase extends RuntimePhase>(phase: TPhase): HandlerBuilder<TPhase, false> {
  return HandlerBuilder.create(phase);
}
