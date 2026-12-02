import { getOrCreateGlobal } from "./global-store";
import type { Identifier } from "./name";

export interface RegistryEntry<T = unknown, M = unknown> {
  readonly name: string;
  readonly def: T;
  readonly meta?: M;
}

export interface Registry {
  register(name: string, def: unknown, meta?: unknown): void;
  has(name: string): boolean;
  get(name: string): unknown;
  find(predicate: (entry: RegistryEntry) => boolean): RegistryEntry | undefined;
  names(): string[];
  reset(): void;
}

export function createRegistry(namespace: Identifier): Registry {
  const key = `${namespace}.registry` as Identifier;
  const map = () => getOrCreateGlobal<Map<string, RegistryEntry>>(key, () => new Map());

  return {
    register(name, def, meta?) {
      const m = map();
      const existing = m.get(name);
      if (existing && existing.def !== def) {
        throw new Error(`[${namespace}] duplicate definition "${name}"`);
      }
      m.set(name, { name, def, meta });
    },
    has: (name) => map().has(name),
    get: (name) => map().get(name)?.def,
    find: (predicate) => {
      for (const entry of map().values()) {
        if (predicate(entry)) {
          return entry;
        }
      }
      return undefined;
    },
    names: () => [...map().keys()],
    reset: () => map().clear()
  };
}
