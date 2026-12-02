import { SetMetadata } from "@nestjs/common";
import { POLICY_MARKER } from "./tokens";
import { POLICY_SCOPE_CONFIGURATION_INVALID } from "./errors";

export type PolicyMarker = "authorize" | "scope";

export function claimMethod(
  kind: PolicyMarker,
  target: object,
  propertyKey: string | symbol,
  descriptor: PropertyDescriptor
): void {
  const existing = Reflect.getMetadata(POLICY_MARKER, descriptor.value) as PolicyMarker | undefined;
  if (existing !== undefined) {
    throw POLICY_SCOPE_CONFIGURATION_INVALID.create({
      issue: "conflicting_decorators",
      target: `${target.constructor.name}.${String(propertyKey)}`,
      applied: kind,
      existing
    });
  }
  SetMetadata(POLICY_MARKER, kind)(target, propertyKey, descriptor);
}
