import type { IdentityShapeOf, OriginKind, RawOf } from "./types";
import type { IdentitySource } from "./contracts";

class IdentitySourceBuilder<Kind extends OriginKind> {
  constructor(private readonly kind: Kind) {}

  read(
    readFn: (raw: RawOf<Kind>) => IdentityShapeOf<Kind> | undefined
  ): IdentitySource<Kind, RawOf<Kind>, IdentityShapeOf<Kind>> {
    return Object.freeze({
      kind: this.kind,
      read: readFn
    });
  }
}

export function identitySource<const Kind extends OriginKind>(
  kind: Kind
): IdentitySourceBuilder<Kind> {
  return new IdentitySourceBuilder(kind);
}
