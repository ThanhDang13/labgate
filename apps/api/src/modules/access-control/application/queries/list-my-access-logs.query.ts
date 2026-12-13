import { IQuery } from "@nestjs/cqrs";
import type { PaginationMetadata } from "@labgate/shared";

export type ListMyAccessLogsQueryPayload = {
  userId: string; // From JWT, always the caller
  roomId?: string;
  from?: string;
  to?: string;
  pageIndex: number;
  pageSize: number;
  sortBy: "timestamp" | "decision" | "createdAt";
  order: "asc" | "desc";
};

export type ListMyAccessLogsQueryResult = {
  data: Array<{
    id: string;
    deviceId: string;
    roomId: string;
    userId: string;
    timestamp: string;
    decision: string;
    reason: string | null;
    createdAt: string;
  }>;
  meta: PaginationMetadata;
};

export class ListMyAccessLogsQuery implements IQuery {
  constructor(public readonly payload: ListMyAccessLogsQueryPayload) {}
}
