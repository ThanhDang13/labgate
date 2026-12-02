import { globalSymbol } from "@yasa/primitives";
import z from "zod";
import type { Name } from "@yasa/primitives";

export const ERROR_BRAND = globalSymbol("error");

// Validation types
export const validationIssueSchema = z.object({
  path: z.array(z.union([z.string(), z.number()])),
  message: z.string(),
  code: z.string(),
  expected: z.unknown().optional(),
  received: z.unknown().optional()
});

export const validationIssuesSchema = z.object({
  issues: z.array(validationIssueSchema)
});

export type ValidationIssue = z.infer<typeof validationIssueSchema>;
export type ValidationIssues = z.infer<typeof validationIssuesSchema>;

export const ERROR_CATEGORIES = [
  "validation",
  "auth",
  "forbidden",
  "not_found",
  "conflict",
  "internal",
  "external"
] as const;

export type ErrorCategory = (typeof ERROR_CATEGORIES)[number];

export type SystemErrorCategory = "internal" | "external";

export type ErrorCode = Name;

export type NoParams = z.ZodType<Record<string, never>, Record<string, never>>;

export type CreateArgs<S extends z.ZodType> =
  Record<never, never> extends z.input<S> ? [params?: z.input<S>] : [params: z.input<S>];

export interface AppError<
  TCode extends string = string,
  TParams = unknown,
  TCategory extends ErrorCategory = ErrorCategory
> extends Error {
  readonly code: TCode;
  readonly category: TCategory;
  readonly params: TParams;
  readonly message: string;
  readonly expected: boolean;
  readonly cause?: unknown;
}

export interface ErrorSpec<TCategory extends ErrorCategory, S extends z.ZodType> {
  readonly category: TCategory;
  readonly params?: S;
  readonly message: (params: z.input<S>) => string;
  readonly expected?: boolean;
  readonly redact?: readonly string[];
}

export interface ErrorBuilder<
  TCode extends string,
  TCategory extends ErrorCategory,
  S extends z.ZodType
> {
  create(...args: CreateArgs<S>): AppError<TCode, z.input<S>, TCategory>;
}

export interface ErrorDefinition<
  TCode extends string,
  TCategory extends ErrorCategory,
  S extends z.ZodType
> extends ErrorBuilder<TCode, TCategory, S> {
  readonly code: TCode;
  readonly category: TCategory;
  readonly message: (params: z.input<S>) => string;
  withCause(cause: unknown): ErrorBuilder<TCode, TCategory, S>;
  is(err: unknown): err is AppError<TCode, z.input<S>, TCategory>;
}
