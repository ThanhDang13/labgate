/**
 * Branded error type for compile-time validation and error messages.
 * Used to provide clear type-level feedback when constraints are violated.
 *
 * @example
 * ```ts
 * type Result<T> = T extends string
 *   ? T
 *   : CompileError<"Expected string type">;
 * ```
 */
export type CompileError<Msg extends string> = { __compileError: Msg };
