import { Query } from "@nestjs/cqrs";
import type { Role } from "@labgate/shared";

export type ListUsersQueryPayload = {
  role?: Role;
  isActive?: boolean;
};

export type ListUsersQueryResult = {
  users: Array<{
    id: string;
    email: string;
    fullname: string;
    role: string;
    isActive: boolean;
    studentId?: string;
    createdAt: string;
  }>;
};

export class ListUsersQuery extends Query<ListUsersQueryResult> {
  constructor(public readonly payload: ListUsersQueryPayload) {
    super();
  }
}
