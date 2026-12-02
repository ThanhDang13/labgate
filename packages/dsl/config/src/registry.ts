import { createRegistry } from "@yasa/primitives";
import type { ConfigToken } from "./token";

const definitionRegistry = createRegistry("config");
const valueRegistry = new Map<ConfigToken<unknown>, unknown>();

export function registerDefinition(name: string, definition: unknown): void {
  definitionRegistry.register(name, definition);
}

export function hasDefinition(name: string): boolean {
  return definitionRegistry.has(name);
}

export function storeValue<T>(token: ConfigToken<T>, value: T): void {
  valueRegistry.set(token, value);
}

export function getValue<T>(token: ConfigToken<T>): T | undefined {
  return valueRegistry.get(token) as T | undefined;
}

export function hasValue<T>(token: ConfigToken<T>): boolean {
  return valueRegistry.has(token);
}
