import { IQuery } from "@nestjs/cqrs";
import type { PaginationMetadata } from "@labgate/shared";

export type ListRoomsQueryPayload = {
  pageIndex: number;
  pageSize: number;
  sortBy: "name" | "building" | "createdAt";
  order: "asc" | "desc";
  userId: string;
  userRoles: readonly string[];
};

export type ListRoomsQueryResult = {
  data: Array<{
    id: string;
    name: string;
    building: string;
    floor: number;
    status: string;
    requiresExplicitAccess: boolean;
    operatingHoursStart: string | null;
    operatingHoursEnd: string | null;
  }>;
  meta: PaginationMetadata;
};

export class ListRoomsQuery implements IQuery {
  constructor(public readonly payload: ListRoomsQueryPayload) {}
}
