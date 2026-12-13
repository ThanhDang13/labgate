import { IQuery } from "@nestjs/cqrs";
import type { DeviceUnlockRequestStatus, PaginationMetadata } from "@labgate/shared";

export type ListDeviceUnlockRequestsQueryPayload = {
  status?: DeviceUnlockRequestStatus;
  pageIndex: number;
  pageSize: number;
  order: "asc" | "desc";
};

export type ListDeviceUnlockRequestItem = {
  id: string;
  userId: string;
  userEmail: string;
  userFullname: string;
  status: DeviceUnlockRequestStatus;
  reason: string | null;
  requestedAt: string;
  resolvedAt: string | null;
  resolvedBy: string | null;
};

export type ListDeviceUnlockRequestsQueryResult = {
  data: ListDeviceUnlockRequestItem[];
  meta: PaginationMetadata;
};

export class ListDeviceUnlockRequestsQuery implements IQuery {
  constructor(public readonly payload: ListDeviceUnlockRequestsQueryPayload) {}
}
