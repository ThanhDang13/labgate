import type { DisplayPerson } from "@labgate/contracts-http/access-control";
import { Query } from "@nestjs/cqrs";

export type ListRoomManagersQueryPayload = {
  roomId: string;
};

export type ListRoomManagersQueryResult = {
  id: string;
  instructorId: string;
  roomId: string;
  assignedBy: string;
  instructor: DisplayPerson | null;
  createdAt: string;
}[];

export class ListRoomManagersQuery extends Query<ListRoomManagersQueryResult> {
  constructor(public readonly payload: ListRoomManagersQueryPayload) {
    super();
  }
}
