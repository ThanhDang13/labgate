import { IQuery } from "@nestjs/cqrs";

export type ListReadersQueryPayload = {
  roomId?: string;
};

export type ListReadersQueryResult = {
  id: string;
  publicKey: string;
  roomId: string;
  room: { name: string; building: string; floor: number } | null;
  status: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}[];

export class ListReadersQuery implements IQuery {
  constructor(public readonly payload: ListReadersQueryPayload) {}
}
