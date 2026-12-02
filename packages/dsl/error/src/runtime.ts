import type { AppError } from "./types";
import type { ErrorSerializer, ErrorSerializerOptions, SerializedError } from "./serializer";

export const RUNTIME_PHASES = ["bootstrap", "transport", "worker", "process", "shutdown"] as const;

export type RuntimePhase = (typeof RUNTIME_PHASES)[number];

export type ErrorAction = "none" | "retry" | "exit";

export const ERROR_ACTION_PRIORITY: Readonly<Record<ErrorAction, number>> = {
  none: 0,
  retry: 1,
  exit: 2
};

export type ErrorOutcome =
  | { readonly handled: false; readonly action: "none" }
  | { readonly handled: true; readonly action: ErrorAction };

export type ErrorHandlerFaultReason = "timeout" | "threw";

export interface ErrorHandler<TPhase extends RuntimePhase = RuntimePhase> {
  readonly phase: TPhase;
  readonly timeoutMs?: number;
  handle(error: AppError): ErrorOutcome | Promise<ErrorOutcome>;
}

export interface ErrorNormalizer {
  normalize(error: unknown): AppError | undefined;
}

export interface ErrorRuntime {
  normalize(error: unknown): AppError;
  handle(error: AppError, phase: RuntimePhase): Promise<ErrorOutcome>;
  serialize(error: unknown, options?: ErrorSerializerOptions): SerializedError;
}

export type { ErrorSerializer, ErrorSerializerOptions, SerializedError };
