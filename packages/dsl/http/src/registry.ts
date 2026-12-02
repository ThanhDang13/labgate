import { createRegistry, type Registry } from "@yasa/primitives";
import type { ContractDefinition } from "./types";
import { ROUTE_CONFLICT } from "./errors";

interface ContractRegistryMeta {
  readonly signature: string;
}

class ContractRegistry {
  private readonly registry: Registry;

  constructor() {
    this.registry = createRegistry("http.contract");
  }

  register(name: string, definition: ContractDefinition, signature: string): void {
    // Check for signature collision
    const collision = this.registry.find(
      (entry) => (entry.meta as ContractRegistryMeta)?.signature === signature
    );

    if (collision) {
      throw ROUTE_CONFLICT.create({
        a: name,
        b: collision.name,
        signature
      });
    }

    // Register with signature as metadata
    this.registry.register(name, definition, { signature } satisfies ContractRegistryMeta);
  }

  has(name: string): boolean {
    return this.registry.has(name);
  }

  get(name: string): ContractDefinition | undefined {
    return this.registry.get(name) as ContractDefinition | undefined;
  }
}

export const contractRegistry = new ContractRegistry();
