import { Query } from "@nestjs/cqrs";

export type ListRoomAccessQueryPayload = {
  roomId: string;
};

export type ListRoomAccessQueryResult = {
  id: string;
  userId: string;
  roomId: string;
  grantedBy: string;
  expiresAt: string | null;
  createdAt: string;
}[];

export class ListRoomAccessQuery extends Query<ListRoomAccessQueryResult> {
  constructor(public readonly payload: ListRoomAccessQueryPayload) {
    super();
  }
}
