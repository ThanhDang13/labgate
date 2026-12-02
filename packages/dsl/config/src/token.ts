import { globalSymbol, Identifier } from "@yasa/primitives";

export type ConfigToken<T = unknown> = symbol & { __type?: T };

export function createTokenFromName<T>(name: Identifier): ConfigToken<T> {
  return globalSymbol(`config.${name}` as const) as ConfigToken<T>;
}

// Type helper for inferring config shape
export type InferConfig<T extends { get(): any }> = ReturnType<T["get"]>;
