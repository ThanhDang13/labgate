import { Query } from "@nestjs/cqrs";

export type ListAccessLogsQueryPayload = {
  roomId?: string;
  userId?: string;
  limit?: number;
  offset?: number;
};

export type ListAccessLogsQueryResult = {
  id: string;
  deviceId: string;
  roomId: string;
  userId: string;
  timestamp: string;
  decision: string;
  reason: string | null;
  createdAt: string;
}[];

export class ListAccessLogsQuery extends Query<ListAccessLogsQueryResult> {
  constructor(public readonly payload: ListAccessLogsQueryPayload) {
    super();
  }
}
