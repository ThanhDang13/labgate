import type { Identifier } from "./name";

const PREFIX = "yasa.";

const store = globalThis as unknown as Record<symbol, unknown>;

export const globalSymbol = (key: Identifier): symbol => Symbol.for(PREFIX + key);

export function getGlobal<T>(key: Identifier): T | undefined {
  return store[globalSymbol(key)] as T | undefined;
}

export function setGlobal<T>(key: Identifier, value: T): void {
  store[globalSymbol(key)] = value;
}

export function clearGlobal(key: Identifier): void {
  delete store[globalSymbol(key)];
}

export function getOrCreateGlobal<T>(key: Identifier, create: () => T): T {
  const sym = globalSymbol(key);
  if (!(sym in store)) store[sym] = create();
  return store[sym] as T;
}
