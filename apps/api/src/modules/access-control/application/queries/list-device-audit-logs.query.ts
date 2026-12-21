import type { DisplayPerson } from "@labgate/contracts-http/access-control";
import { IQuery } from "@nestjs/cqrs";
import type { PaginationMetadata } from "@labgate/shared";

export type ListDeviceAuditLogsQueryPayload = {
  deviceId?: string;
  userId?: string;
  userSearch?: string;
  includeOtherActor: boolean;
  pageIndex: number;
  pageSize: number;
  sortBy: "timestamp" | "event" | "createdAt";
  order: "asc" | "desc";
};

export type ListDeviceAuditLogsQueryResult = {
  appliedUserSearch?: string;
  data: Array<{
    id: string;
    deviceId: string;
    userId: string;
    event: string;
    performedBy: string;
    user: DisplayPerson | null;
    actor: DisplayPerson | null;
    metadata: Record<string, unknown> | null;
    timestamp: string;
    createdAt: string;
    updatedAt: string;
  }>;
  meta: PaginationMetadata;
};

export class ListDeviceAuditLogsQuery implements IQuery {
  constructor(public readonly payload: ListDeviceAuditLogsQueryPayload) {}
}
