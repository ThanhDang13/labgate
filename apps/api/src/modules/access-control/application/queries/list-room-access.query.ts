import type { DisplayPerson } from "@labgate/contracts-http/access-control";
import { Query } from "@nestjs/cqrs";

export type ListRoomAccessQueryPayload = {
  roomId: string;
};

export type ListRoomAccessQueryResult = {
  id: string;
  userId: string;
  roomId: string;
  grantedBy: string;
  grantee: DisplayPerson | null;
  grantor: DisplayPerson | null;
  expiresAt: string | null;
  createdAt: string;
}[];

export class ListRoomAccessQuery extends Query<ListRoomAccessQueryResult> {
  constructor(public readonly payload: ListRoomAccessQueryPayload) {
    super();
  }
}
