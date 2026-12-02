/* eslint-disable @typescript-eslint/no-explicit-any */
import type { z } from "zod";
import type { CompileError } from "@yasa/primitives";

/**
 * Extract all path parameter names from a path string.
 * Example: "/users/:userId/posts/:postId" → "userId" | "postId"
 */
type ExtractPathParams<T extends string> = T extends `${string}/:${infer Param}/${infer Rest}`
  ? Param | ExtractPathParams<`/${Rest}`>
  : T extends `${string}/:${infer Param}`
    ? Param
    : never;

/**
 * Validates that params schema keys exactly match path parameters.
 * Returns the schema if valid, CompileError if mismatch.
 */
export type ValidateParams<TPath extends string, TParams extends z.ZodObject<any>> = [
  ExtractPathParams<TPath>
] extends [never]
  ? TParams
  : keyof TParams["shape"] extends ExtractPathParams<TPath>
    ? ExtractPathParams<TPath> extends keyof TParams["shape"]
      ? TParams
      : CompileError<`Params mismatch: path expects "${ExtractPathParams<TPath>}" but schema has "${keyof TParams["shape"] & string}"`>
    : CompileError<`Params mismatch: path expects "${ExtractPathParams<TPath>}" but schema has "${keyof TParams["shape"] & string}"`>;
