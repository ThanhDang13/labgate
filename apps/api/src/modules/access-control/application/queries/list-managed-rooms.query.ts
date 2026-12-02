import { IQuery } from "@nestjs/cqrs";
import type { PaginationMetadata } from "@labgate/shared";

export type ListManagedRoomsQueryPayload = {
  pageIndex: number;
  pageSize: number;
  sortBy: "name" | "building" | "createdAt";
  order: "asc" | "desc";
  instructorId: string;
};

export type ListManagedRoomsQueryResult = {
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

export class ListManagedRoomsQuery implements IQuery {
  constructor(public readonly payload: ListManagedRoomsQueryPayload) {}
}
