import { expectTypeOf } from "vitest";
import type { AppError } from "./types";
import { errorRuntime } from "./runtime-builder";
import { handler } from "./handler";
import { normalizer } from "./normalizer";
import type { ErrorHandler, ErrorNormalizer, ErrorOutcome, ErrorRuntime } from "./runtime";

const appError = {} as AppError;

const transportHandler = handler("transport")
  .filter((value) => value.category !== "internal")
  .timeout(3000)
  .handle(() => ({ handled: true, action: "none" as const }))
  .build();

expectTypeOf(transportHandler).toMatchTypeOf<ErrorHandler<"transport">>();
expectTypeOf(transportHandler.phase).toEqualTypeOf<"transport">();
const transportOutcome: ErrorOutcome | Promise<ErrorOutcome> = transportHandler.handle(appError);

const errorNormalizer = normalizer<Error>()
  .match((value): value is Error => value instanceof Error)
  .normalize((value) => ({
    name: "AppError",
    code: "test.error",
    category: "internal",
    message: value.message,
    params: {},
    expected: false
  }))
  .build();

expectTypeOf(errorNormalizer).toMatchTypeOf<ErrorNormalizer>();

const unknownError = (cause: unknown): AppError => ({
  name: "AppError",
  code: "runtime.unknown",
  category: "internal",
  message: "Unexpected error",
  params: { cause },
  expected: false
});

const noHooks = errorRuntime();
// @ts-expect-error missing .hooks()
noHooks.build();

const runtime = errorRuntime()
  .handler(transportHandler)
  .normalizer(errorNormalizer)
  .timeout(5000)
  .hooks({
    unknownError,
    onHandlerFault: (phase, reason) => {
      expectTypeOf(phase).toEqualTypeOf<
        "bootstrap" | "process" | "transport" | "worker" | "shutdown"
      >();
      expectTypeOf(reason).toEqualTypeOf<"timeout" | "threw">();
    },
    onNormalizerFault: (index, reason) => {
      expectTypeOf(index).toEqualTypeOf<number>();
      expectTypeOf(reason).toEqualTypeOf<"threw">();
    }
  })
  .build();

expectTypeOf(runtime).toMatchTypeOf<ErrorRuntime>();
