import { Query } from "@nestjs/cqrs";

export type ListRoomManagersQueryPayload = {
  roomId: string;
};

export type ListRoomManagersQueryResult = {
  id: string;
  instructorId: string;
  roomId: string;
  assignedBy: string;
  createdAt: string;
}[];

export class ListRoomManagersQuery extends Query<ListRoomManagersQueryResult> {
  constructor(public readonly payload: ListRoomManagersQueryPayload) {
    super();
  }
}
