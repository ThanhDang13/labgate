import { createDecorator } from "@toss/nestjs-aop";
import { claimMethod } from "./marker";
import { SCOPE } from "./tokens";
import { POLICY_SCOPE_CONFIGURATION_INVALID } from "./errors";

export interface ScopeMetadata {
  readonly name?: string;
}

export function Scope(name?: string) {
  if (name !== undefined && !name.trim()) {
    throw POLICY_SCOPE_CONFIGURATION_INVALID.create({ issue: "empty_name", decorator: "scope" });
  }

  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ): PropertyDescriptor {
    claimMethod("scope", target, propertyKey, descriptor);
    createDecorator(SCOPE, { name } satisfies ScopeMetadata)(target, propertyKey, descriptor);
    return descriptor;
  };
}
