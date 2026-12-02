import type z from "zod";
import { isAppError } from "./is-error";
import { errorRegistry } from "./registry";
import { ERROR_BRAND } from "./types";
import type {
  AppError,
  CreateArgs,
  ErrorBuilder,
  ErrorCategory,
  ErrorCode,
  ErrorDefinition,
  ErrorSpec,
  NoParams
} from "./types";
import { assertName, createRedactor } from "@yasa/primitives";

class AppErrorImpl<TCode extends string, TParams, TCategory extends ErrorCategory>
  extends Error
  implements AppError<TCode, TParams, TCategory>
{
  readonly code: TCode;
  readonly category: TCategory;
  readonly params: TParams;
  readonly expected: boolean;

  constructor(
    code: TCode,
    category: TCategory,
    params: TParams,
    message: string,
    expected: boolean,
    cause: unknown
  ) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "AppError";
    this.code = code;
    this.category = category;
    this.params = params;
    this.expected = expected;
    Object.defineProperty(this, ERROR_BRAND, { value: true });
  }
}

export function defineError<
  const TCode extends ErrorCode,
  TCategory extends ErrorCategory,
  S extends z.ZodType = NoParams
>(code: TCode, spec: ErrorSpec<TCategory, S>): ErrorDefinition<TCode, TCategory, S> {
  assertName(code, (value) => `Invalid error code "${value}": expected "domain.action" lowercase`);

  const build = (cause: unknown, args: CreateArgs<S>): AppError<TCode, z.input<S>, TCategory> => {
    const [raw] = args as [z.input<S>?];
    const params = (raw ?? {}) as z.input<S>;

    const redact = createRedactor(spec.redact);

    const safeParams = redact(params);

    return new AppErrorImpl(
      code,
      spec.category,
      safeParams,
      spec.message(safeParams),
      spec.expected ?? false,
      cause
    );
  };

  const definition: ErrorDefinition<TCode, TCategory, S> = {
    code,
    category: spec.category,
    message: spec.message,
    create: (...args) => build(undefined, args),
    withCause: (cause): ErrorBuilder<TCode, TCategory, S> => ({
      create: (...args) => build(cause, args)
    }),
    is: (err): err is AppError<TCode, z.input<S>, TCategory> => isAppError(err) && err.code === code
  };

  errorRegistry.register(code, definition);
  return definition;
}
