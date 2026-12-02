/* eslint-disable @typescript-eslint/no-explicit-any */
import { CompileError } from "@yasa/primitives";
import type { z } from "zod";

/**
 * Augmentable interface for authentication methods.
 * Apps can extend this via module augmentation to add type-safe auth methods.
 */
export interface AuthMethods {
  // Apps augment this interface with their auth method keys
}

export type AuthMethod = keyof AuthMethods;

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ContractDefinition<
  TMethod extends HttpMethod = HttpMethod,
  TPath extends string = string,
  TVersion extends string = string,
  TStatus extends number = number,
  TAuth extends AuthMethod | undefined = AuthMethod | undefined,
  TBody extends z.ZodType | never = never,
  TQuery extends z.ZodType | never = never,
  TParams extends z.ZodType | never = never,
  TResponse extends z.ZodType | never = never
> {
  readonly method: TMethod;
  readonly path: TPath;
  readonly version: TVersion;
  readonly status: TStatus;
  readonly summary?: string;
  readonly description?: string;
  readonly auth?: TAuth;
  readonly body?: TBody;
  readonly query?: TQuery;
  readonly params?: TParams;
  readonly response?: TResponse;
}

/**
 * Broad constraint type that accepts any contract definition with any schema types
 */
export type AnyContractDefinition = ContractDefinition<
  HttpMethod,
  string,
  string,
  number,
  AuthMethod | undefined,
  z.ZodType | never,
  z.ZodType | never,
  z.ZodType | never,
  z.ZodType | never
>;

/**
 * Extract input type from params in ContractDefinition
 */
export type ExtractParamsInput<T extends AnyContractDefinition> = T extends { params?: infer P }
  ? P extends z.ZodType
    ? z.input<P>
    : never
  : never;

export type ContractBodySchema<T extends AnyContractDefinition> =
  Extract<T["body"], z.ZodType> extends never ? undefined : Extract<T["body"], z.ZodType>;

export type ContractQuerySchema<T extends AnyContractDefinition> =
  Extract<T["query"], z.ZodType> extends never ? undefined : Extract<T["query"], z.ZodType>;

export type ContractParamsSchema<T extends AnyContractDefinition> =
  Extract<T["params"], z.ZodType> extends never ? undefined : Extract<T["params"], z.ZodType>;

export type ContractResponseSchema<T extends AnyContractDefinition> =
  Extract<T["response"], z.ZodType> extends never ? undefined : Extract<T["response"], z.ZodType>;

export interface Contract<T extends AnyContractDefinition = AnyContractDefinition> {
  readonly definition: T;
  getBody(): ContractBodySchema<T>;
  getQuery(): ContractQuerySchema<T>;
  getParams(): ContractParamsSchema<T>;
  getResponse(): ContractResponseSchema<T>;
  getFullPath(): string;
  getFullPath(params: ExtractParamsInput<T>): string;
  getSignature(): string;
  getStatus(): number;
  getAuth(): keyof AuthMethods | undefined;
  getMethod(): HttpMethod;
  getSummary(): string | undefined;
  getDescription(): string | undefined;
}

/**
 * Type inference utilities with proper never handling
 * Wrap in tuple to avoid distributive conditional types
 */
export type SchemaInput<T> = [T] extends [never] ? never : T extends z.ZodType ? z.input<T> : never;

export type SchemaOutput<T> = [T] extends [never]
  ? never
  : T extends z.ZodType
    ? z.output<T>
    : never;

export type InferBody<T> = T extends { definition: { body?: infer B } } ? SchemaOutput<B> : never;

export type InferBodyInput<T> = T extends { definition: { body?: infer B } }
  ? SchemaInput<B>
  : never;

export type InferQuery<T> = T extends { definition: { query?: infer Q } } ? SchemaOutput<Q> : never;

export type InferQueryInput<T> = T extends { definition: { query?: infer Q } }
  ? SchemaInput<Q>
  : never;

export type InferParams<T> = T extends { definition: { params?: infer P } }
  ? SchemaOutput<P>
  : never;

export type InferParamsInput<T> = T extends { definition: { params?: infer P } }
  ? SchemaInput<P>
  : never;

export type InferResponse<T> = T extends { definition: { response?: infer R } }
  ? SchemaOutput<R>
  : never;

export type AssertReturn<
  TFunction extends (...args: never[]) => unknown,
  TExpected,
  TMsg extends string
> = Awaited<ReturnType<TFunction>> extends TExpected ? unknown : CompileError<TMsg>;

export type StrictMethodDecorator<
  TExpected,
  TMsg extends string = "Method return type does not match expected schema"
> = <TFunction extends (...args: never[]) => unknown>(
  target: object & AssertReturn<TFunction, TExpected, TMsg>,
  propertyKey: string | symbol,
  descriptor: TypedPropertyDescriptor<TFunction>
) => TypedPropertyDescriptor<TFunction> | void;
