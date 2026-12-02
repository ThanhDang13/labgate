import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";

export const InternalSubject = resolver("internal").subject<{
  type: "system";
}>();

@Injectable()
export class InternalSubjectResolver extends InternalSubject.implement() {
  override readonly resolve: ResolveOf<typeof InternalSubject> = async ({ identity }) => {
    // Verify identity is from internal origin
    if (!identity || typeof identity !== "object" || !("type" in identity) || identity.type !== "system") {
      return null;
    }

    return {
      type: "system"
    };
  };
}
