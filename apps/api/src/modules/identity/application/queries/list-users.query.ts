import { Query } from "@nestjs/cqrs";
import type { PaginationMetadata, Role } from "@labgate/shared";

export type ListUsersQueryPayload = {
  role?: Role;
  isActive?: boolean;
  pageIndex: number;
  pageSize: number;
  sortBy: "createdAt" | "fullname" | "email";
  order: "asc" | "desc";
};

export type ListUsersQueryResult = {
  data: Array<{
    id: string;
    email: string;
    fullname: string;
    role: string;
    isActive: boolean;
    canRegisterDevice: boolean;
    studentId?: string;
    createdAt: string;
    updatedAt: string;
  }>;
  meta: PaginationMetadata;
};

export class ListUsersQuery extends Query<ListUsersQueryResult> {
  constructor(public readonly payload: ListUsersQueryPayload) {
    super();
  }
}
