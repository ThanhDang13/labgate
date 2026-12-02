import { createRedactor, redact } from "@yasa/primitives";
import { isAppError } from "./is-error";
import type { AppError } from "./types";

export interface ErrorSerializerOptions {
  readonly includeParams?: boolean;
  readonly includeStack?: boolean;
  readonly includeCause?: boolean;
  readonly includeMessage?: boolean;
}

export interface SerializedCause {
  readonly name: string;
  readonly message: string;
  readonly code?: string;
  readonly stack?: string;
  readonly cause?: SerializedCause;
  readonly causes?: SerializedCause[];
}

export interface SerializedError {
  readonly code: string;
  readonly category: string;
  readonly message: string;
  readonly params?: unknown;
  readonly stack?: string;
  readonly cause?: SerializedCause;
}

export type SerializeError = (error: unknown, options: ErrorSerializerOptions) => SerializedError;

export interface ErrorSerializer {
  serialize(error: unknown, options?: ErrorSerializerOptions): SerializedError;
}

export interface SerializerPolicy {
  readonly message?: (error: AppError) => string;
  readonly params?: (error: AppError) => unknown;
  readonly redact?: readonly string[];
  readonly publicMessage?: string;
}

export const PUBLIC_MESSAGE = "We encountered an unexpected issue. Please try again later.";

export const DEFAULT_INTERNAL_ERROR = Object.freeze({
  code: "unknown",
  category: "internal",
  message: PUBLIC_MESSAGE
});

function serializeCause(e: unknown, depth = 0, seen = new WeakSet<object>()): SerializedCause {
  if (depth > 5) return { name: "...", message: "max depth reached" };

  if (!(e instanceof Error)) {
    return {
      name: (e as { constructor?: { name?: string } } | null)?.constructor?.name ?? typeof e,
      message: String(e)
    };
  }

  if (seen.has(e)) return { name: e.name, message: "[Circular]" };
  seen.add(e);

  const code = "code" in e && e.code != null ? String(e.code) : undefined;
  const errors = "errors" in e && Array.isArray(e.errors) ? e.errors : [];
  const causes =
    errors.length > 0 ? errors.map((error) => serializeCause(error, depth + 1, seen)) : undefined;
  const cause = e.cause != null ? serializeCause(e.cause, depth + 1, seen) : undefined;

  return {
    name: e.name,
    message: e.message,
    ...(code != null ? { code } : {}),
    ...(e.stack != null ? { stack: e.stack } : {}),
    ...(causes != null ? { causes } : {}),
    ...(cause != null ? { cause } : {})
  };
}

export function serializeError(
  error: unknown,
  options: ErrorSerializerOptions = {},
  policy: SerializerPolicy = {},
  sanitizer: <T>(value: T) => T = redact
): SerializedError {
  const fallbackMessage = policy.publicMessage ?? PUBLIC_MESSAGE;

  if (isAppError(error)) {
    const unexpectedInternal = error.category === "internal" && !error.expected;
    const includeParams = options.includeParams ?? false;
    const includeStack = options.includeStack ?? unexpectedInternal;
    const includeCause = options.includeCause ?? unexpectedInternal;
    const includeMessage = options.includeMessage ?? !unexpectedInternal;

    const rawParams = policy.params ? policy.params(error) : error.params;
    const params = includeParams && rawParams !== undefined ? sanitizer(rawParams) : undefined;

    return {
      code: error.code,
      category: error.category,
      message: policy.message
        ? policy.message(error)
        : includeMessage
          ? error.message
          : fallbackMessage,
      ...(params !== undefined ? { params } : {}),
      ...(includeStack && error.stack ? { stack: error.stack } : {}),
      ...(includeCause && error.cause != null
        ? { cause: serializeCause(error.cause, 0, new WeakSet<object>()) }
        : {})
    };
  }

  if (error instanceof Error) {
    const includeStack = options.includeStack ?? false;
    const includeCause = options.includeCause ?? false;
    const includeMessage = options.includeMessage ?? false;
    return {
      code: "unknown",
      category: "internal",
      message: includeMessage ? error.message : fallbackMessage,
      ...(includeStack && error.stack ? { stack: error.stack } : {}),
      ...(includeCause && error.cause != null
        ? { cause: serializeCause(error.cause, 0, new WeakSet<object>()) }
        : {})
    };
  }

  return DEFAULT_INTERNAL_ERROR;
}

interface SerializerState {
  readonly options: ErrorSerializerOptions;
  readonly policy: SerializerPolicy;
  readonly serialize?: SerializeError;
}

export class SerializerBuilder<TSerialize extends boolean = false> {
  private constructor(private readonly state: SerializerState) {}

  static create(): SerializerBuilder<false> {
    return new SerializerBuilder({ options: {}, policy: {} });
  }

  includeParams(value = true): SerializerBuilder<TSerialize> {
    return new SerializerBuilder({
      ...this.state,
      options: { ...this.state.options, includeParams: value }
    });
  }

  includeStack(value = true): SerializerBuilder<TSerialize> {
    return new SerializerBuilder({
      ...this.state,
      options: { ...this.state.options, includeStack: value }
    });
  }

  includeCause(value = true): SerializerBuilder<TSerialize> {
    return new SerializerBuilder({
      ...this.state,
      options: { ...this.state.options, includeCause: value }
    });
  }

  includeMessage(value = true): SerializerBuilder<TSerialize> {
    return new SerializerBuilder({
      ...this.state,
      options: { ...this.state.options, includeMessage: value }
    });
  }

  message(callback: (error: AppError) => string): SerializerBuilder<TSerialize> {
    return new SerializerBuilder({
      ...this.state,
      policy: { ...this.state.policy, message: callback }
    });
  }

  params(callback: (error: AppError) => unknown): SerializerBuilder<TSerialize> {
    return new SerializerBuilder({
      ...this.state,
      policy: { ...this.state.policy, params: callback }
    });
  }

  redact(...keys: readonly string[]): SerializerBuilder<TSerialize> {
    return new SerializerBuilder({
      ...this.state,
      policy: {
        ...this.state.policy,
        redact: [...(this.state.policy.redact ?? []), ...keys]
      }
    });
  }

  publicMessage(message: string): SerializerBuilder<TSerialize> {
    return new SerializerBuilder({
      ...this.state,
      policy: { ...this.state.policy, publicMessage: message }
    });
  }

  serialize(callback: SerializeError): SerializerBuilder<true> {
    return new SerializerBuilder({ ...this.state, serialize: callback });
  }

  build(): ErrorSerializer {
    const self = this as unknown as SerializerBuilder<true>;
    const options = self.state.options;
    const policy = self.state.policy;
    const sanitizer = createRedactor(policy.redact);
    const callback =
      self.state.serialize ?? ((error, values) => serializeError(error, values, policy, sanitizer));

    return {
      serialize(error, overrides) {
        return callback(error, { ...options, ...overrides });
      }
    };
  }
}

export function serializer(): SerializerBuilder<false> {
  return SerializerBuilder.create();
}
