import { Role, UserId$ } from "@labgate/shared";
import { Query } from "@nestjs/cqrs";

export type GetCurrentUserQueryPayload = {
  userId: UserId$;
};

export type GetCurrentUserQueryResult = {
  id: string;
  email: string;
  fullname: string;
  avatar?: string;
  bio?: string;
  role: Role;
};

export class GetCurrentUserQuery extends Query<GetCurrentUserQueryResult> {
  constructor(public readonly payload: GetCurrentUserQueryPayload) {
    super();
  }
}
