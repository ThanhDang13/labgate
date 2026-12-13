import { IQuery } from "@nestjs/cqrs";

export type GetMyAccessSummaryQueryPayload = {
  userId: string; // From JWT, always the caller
};

export type GetMyAccessSummaryQueryResult = {
  totalSessions: number;
  byRoom: Array<{
    roomId: string;
    name: string;
    sessions: number;
    lastVisit: string;
  }>;
};

export class GetMyAccessSummaryQuery implements IQuery {
  constructor(public readonly payload: GetMyAccessSummaryQueryPayload) {}
}
