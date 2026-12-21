import type { DisplayPerson } from "@labgate/contracts-http/access-control";
import { IQuery } from "@nestjs/cqrs";
import type { PaginationMetadata } from "@labgate/shared";

export type ListAccessLogsQueryPayload = {
  roomId?: string;
  userId?: string;
  userSearch?: string;
  pageIndex: number;
  pageSize: number;
  sortBy: "timestamp" | "decision" | "createdAt";
  order: "asc" | "desc";
};

export type ListAccessLogsQueryResult = {
  appliedUserSearch?: string;
  data: Array<{
    id: string;
    deviceId: string;
    roomId: string;
    userId: string;
    user: DisplayPerson | null;
    timestamp: string;
    decision: string;
    reason: string | null;
    createdAt: string;
  }>;
  meta: PaginationMetadata;
};

export class ListAccessLogsQuery implements IQuery {
  constructor(public readonly payload: ListAccessLogsQueryPayload) {}
}
