import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";

export const CallerSubject = resolver("caller").subject<{ id: string; roles: string[] }>();

@Injectable()
export class CallerSubjectResolver extends CallerSubject.implement() {
  override readonly resolve: ResolveOf<typeof CallerSubject> = async ({ identity }) => {
    if (!("id" in identity) || !("roles" in identity)) {
      return null;
    }

    return {
      id: identity.id,
      roles: identity.roles
    };
  };
}
