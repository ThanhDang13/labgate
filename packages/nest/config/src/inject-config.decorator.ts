import { Inject } from "@nestjs/common";
import type { ConfigDefinition } from "@yasa/dsl-config";

export function Config<T>(definition: ConfigDefinition<T>): ParameterDecorator {
  return Inject(definition.token);
}
