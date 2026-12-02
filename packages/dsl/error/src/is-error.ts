import { ERROR_BRAND } from "./types";
import type { AppError, SystemErrorCategory } from "./types";

export function isAppError(value: unknown): value is AppError {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as Record<symbol, unknown>)[ERROR_BRAND] === true
  );
}

export function isSystemError(
  error: AppError
): error is AppError<string, unknown, SystemErrorCategory> {
  return error.category === "internal" || error.category === "external";
}
