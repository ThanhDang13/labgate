export const NAME_PATTERN = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;
export const IDENTIFIER_PATTERN = /^[a-z][a-z0-9_]*$/;

// Branded types for runtime validation
export type Name = `${Lowercase<string>}.${Lowercase<string>}`;
export type Identifier = Lowercase<string>;

export function isName(value: string): value is Name {
  return NAME_PATTERN.test(value);
}

export function assertName(
  value: string,
  message?: (value: string) => string
): asserts value is Name {
  if (!isName(value)) {
    throw new Error(
      message?.(value) ?? `Invalid name "${value}" - must match pattern domain.resource`
    );
  }
}
