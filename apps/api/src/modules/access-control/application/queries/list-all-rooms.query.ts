import { IQuery } from "@nestjs/cqrs";
import type { PaginationMetadata } from "@labgate/shared";

export type ListAllRoomsQueryPayload = {
  pageIndex: number;
  pageSize: number;
  sortBy: "name" | "building" | "createdAt";
  order: "asc" | "desc";
  status?: string;
};

export type ListAllRoomsQueryResult = {
  data: Array<{
    id: string;
    name: string;
    building: string;
    floor: number;
    status: string;
    requiresExplicitAccess: boolean;
    operatingHoursStart: string | null;
    operatingHoursEnd: string | null;
    createdAt: string;
    updatedAt: string;
  }>;
  meta: PaginationMetadata;
};

export class ListAllRoomsQuery implements IQuery {
  constructor(public readonly payload: ListAllRoomsQueryPayload) {}
}
