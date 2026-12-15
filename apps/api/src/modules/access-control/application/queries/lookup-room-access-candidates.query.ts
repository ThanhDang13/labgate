import { Query } from "@nestjs/cqrs";

export type LookupRoomAccessCandidatesQueryPayload = {
  roomId: string;
  identifiers: string[];
};

export type LookupRoomAccessCandidatesQueryResult = {
  id: string;
  fullname: string;
  email: string;
  studentId: string | null;
  role: string;
}[];

export class LookupRoomAccessCandidatesQuery extends Query<LookupRoomAccessCandidatesQueryResult> {
  constructor(public readonly payload: LookupRoomAccessCandidatesQueryPayload) {
    super();
  }
}
