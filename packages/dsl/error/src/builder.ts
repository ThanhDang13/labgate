import type z from "zod";
import type { ErrorCode, ErrorCategory, ErrorDefinition, NoParams } from "./types";
import type { CompileError } from "@yasa/primitives";
import { defineError } from "./define";

interface BuilderState<P extends z.ZodType> {
  readonly code?: ErrorCode;
  readonly category?: ErrorCategory;
  readonly params?: P;
  readonly message?: (params: z.input<P>) => string;
  readonly expected?: boolean;
  readonly redact: readonly string[];
}

type MissingParts<
  TCode extends ErrorCode | undefined,
  TCategory extends ErrorCategory | undefined,
  TMessage extends boolean
> =
  | ([TCode] extends [ErrorCode] ? never : ".code()")
  | ([TCategory] extends [ErrorCategory] ? never : ".category()")
  | ([TMessage] extends [true] ? never : ".message()");

type BuildGuard<
  TCode extends ErrorCode | undefined,
  TCategory extends ErrorCategory | undefined,
  TMessage extends boolean,
  Self
> = [MissingParts<TCode, TCategory, TMessage>] extends [never]
  ? Self
  : CompileError<`Cannot call .build() - missing ${MissingParts<TCode, TCategory, TMessage>}`>;

type RedactGuard<P extends z.ZodType, Self> = [P] extends [NoParams]
  ? CompileError<"Cannot call .redact() before .params() - call .params(schema) first">
  : Self;

export class ErrorBuilder<
  TCode extends ErrorCode | undefined = undefined,
  TCategory extends ErrorCategory | undefined = undefined,
  TMessage extends boolean = false,
  P extends z.ZodType = NoParams
> {
  private constructor(private readonly state: BuilderState<P>) {}

  static create(): ErrorBuilder<undefined, undefined, false, NoParams> {
    return new ErrorBuilder<undefined, undefined, false, NoParams>({
      redact: []
    });
  }

  code<C extends ErrorCode>(code: C): ErrorBuilder<C, TCategory, TMessage, P> {
    return new ErrorBuilder({
      ...this.state,
      code
    });
  }

  category<K extends ErrorCategory>(category: K): ErrorBuilder<TCode, K, TMessage, P> {
    return new ErrorBuilder({
      ...this.state,
      category
    });
  }

  params<T extends z.ZodType>(params: T): ErrorBuilder<TCode, TCategory, false, T> {
    return new ErrorBuilder<TCode, TCategory, false, T>({
      code: this.state.code,
      category: this.state.category,
      params,
      message: undefined,
      expected: this.state.expected,
      redact: this.state.redact
    });
  }

  redact<K extends keyof z.input<P> & string>(
    this: RedactGuard<P, ErrorBuilder<TCode, TCategory, TMessage, P>>,
    ...keys: readonly K[]
  ): ErrorBuilder<TCode, TCategory, TMessage, P> {
    const self = this as unknown as ErrorBuilder<TCode, TCategory, TMessage, P>;
    return new ErrorBuilder({
      ...self.state,
      redact: Array.from(new Set([...self.state.redact, ...keys]))
    });
  }

  message(
    message: P extends NoParams ? string | (() => string) : (params: z.input<P>) => string
  ): ErrorBuilder<TCode, TCategory, true, P> {
    const msgFn =
      typeof message === "string"
        ? () => message
        : typeof message === "function" && message.length === 0
          ? (message as () => string)
          : (message as (params: z.input<P>) => string);

    return new ErrorBuilder({
      ...this.state,
      message: msgFn as (params: z.input<P>) => string
    });
  }

  expected(): ErrorBuilder<TCode, TCategory, TMessage, P> {
    return new ErrorBuilder({
      ...this.state,
      expected: true
    });
  }

  build(
    this: BuildGuard<TCode, TCategory, TMessage, ErrorBuilder<TCode, TCategory, TMessage, P>>
  ): ErrorDefinition<ErrorCode, ErrorCategory, P> {
    const self = this as unknown as ErrorBuilder<TCode, TCategory, TMessage, P>;
    return defineError(self.state.code!, {
      category: self.state.category!,
      params: self.state.params,
      message: self.state.message!,
      expected: self.state.expected,
      redact: self.state.redact.length > 0 ? self.state.redact : undefined
    });
  }
}

export function error(): ErrorBuilder<undefined, undefined, false, NoParams> {
  return ErrorBuilder.create();
}
