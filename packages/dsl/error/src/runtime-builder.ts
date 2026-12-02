import type { CompileError } from "@yasa/primitives";
import { isAppError } from "./is-error";
import type { AppError } from "./types";
import type {
  ErrorHandler,
  ErrorHandlerFaultReason,
  ErrorNormalizer,
  ErrorOutcome,
  ErrorRuntime,
  RuntimePhase
} from "./runtime";
import { serializer } from "./serializer";
import type { ErrorSerializer } from "./serializer";

const NOT_HANDLED: ErrorOutcome = { handled: false, action: "none" };

export interface ErrorRuntimeHooks {
  readonly unknownError: (cause: unknown) => AppError;
  readonly onHandlerFault?: (phase: RuntimePhase, reason: ErrorHandlerFaultReason) => void;
  readonly onNormalizerFault?: (index: number, reason: "threw") => void;
}

interface RuntimeState {
  readonly handlers: readonly ErrorHandler[];
  readonly normalizers: readonly ErrorNormalizer[];
  readonly timeoutMs?: number;
  readonly hooks?: ErrorRuntimeHooks;
  readonly errorSerializer?: ErrorSerializer;
}

type BuildGuard<THooks extends boolean, Self> = THooks extends true
  ? Self
  : CompileError<"Cannot call .build() - missing .hooks()">;

export class ErrorRuntimeBuilder<THooks extends boolean = false> {
  private constructor(private readonly state: RuntimeState) {}

  static create(): ErrorRuntimeBuilder<false> {
    return new ErrorRuntimeBuilder({ handlers: [], normalizers: [] });
  }

  hooks(hooks: ErrorRuntimeHooks): ErrorRuntimeBuilder<true> {
    return new ErrorRuntimeBuilder({ ...this.state, hooks });
  }

  handler(value: ErrorHandler): ErrorRuntimeBuilder<THooks> {
    return new ErrorRuntimeBuilder({
      ...this.state,
      handlers: [...this.state.handlers, value]
    });
  }

  normalizer(value: ErrorNormalizer): ErrorRuntimeBuilder<THooks> {
    return new ErrorRuntimeBuilder({
      ...this.state,
      normalizers: [...this.state.normalizers, value]
    });
  }

  timeout(ms: number): ErrorRuntimeBuilder<THooks> {
    return new ErrorRuntimeBuilder({ ...this.state, timeoutMs: ms });
  }

  serializer(value: ErrorSerializer): ErrorRuntimeBuilder<THooks> {
    return new ErrorRuntimeBuilder({ ...this.state, errorSerializer: value });
  }

  build(this: BuildGuard<THooks, ErrorRuntimeBuilder<THooks>>): ErrorRuntime {
    const self = this as unknown as ErrorRuntimeBuilder<true>;
    const state = self.state;
    const options = state.hooks;
    const errorSerializer = state.errorSerializer ?? serializer().build();
    if (!options) {
      throw new Error("Error runtime requires unknownError hook");
    }
    const byPhase = new Map<RuntimePhase, ErrorHandler[]>();

    for (const value of state.handlers) {
      const list = byPhase.get(value.phase) ?? [];
      list.push(value);
      byPhase.set(value.phase, list);
    }

    const runFallbackTimeout = async (
      value: ErrorHandler,
      error: AppError,
      phase: RuntimePhase
    ): Promise<ErrorOutcome> => {
      if (value.timeoutMs !== undefined || state.timeoutMs === undefined) {
        try {
          return await value.handle(error);
        } catch {
          options.onHandlerFault?.(phase, "threw");
          return NOT_HANDLED;
        }
      }

      let timer: ReturnType<typeof setTimeout> | undefined;
      const timeout = new Promise<ErrorOutcome>((resolve) => {
        timer = setTimeout(() => resolve(NOT_HANDLED), state.timeoutMs);
      });

      try {
        const result = Promise.resolve().then(() => value.handle(error));
        const outcome = await Promise.race([result, timeout]);
        if (outcome === NOT_HANDLED) options.onHandlerFault?.(phase, "timeout");
        return outcome;
      } catch {
        options.onHandlerFault?.(phase, "threw");
        return NOT_HANDLED;
      } finally {
        if (timer !== undefined) clearTimeout(timer);
      }
    };

    return {
      normalize(error) {
        if (isAppError(error)) return error;
        for (let index = 0; index < state.normalizers.length; index += 1) {
          try {
            const result = state.normalizers[index].normalize(error);
            if (result) return result;
          } catch {
            options.onNormalizerFault?.(index, "threw");
          }
        }
        return options.unknownError(error);
      },

      async handle(error, phase) {
        const handlers = byPhase.get(phase);
        if (!handlers?.length) return NOT_HANDLED;

        let handled = false;
        let action: ErrorOutcome["action"] = "none";
        for (const value of handlers) {
          const outcome = await runFallbackTimeout(value, error, phase);
          if (outcome.handled) handled = true;
          if (outcome.action === "exit" || (outcome.action === "retry" && action === "none")) {
            action = outcome.action;
          }
        }
        return handled ? { handled: true, action } : NOT_HANDLED;
      },

      serialize(error, overrides) {
        return errorSerializer.serialize(error, overrides);
      }
    };
  }
}

export function errorRuntime(): ErrorRuntimeBuilder<false> {
  return ErrorRuntimeBuilder.create();
}
