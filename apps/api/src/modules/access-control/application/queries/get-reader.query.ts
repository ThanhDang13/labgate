import { IQuery } from "@nestjs/cqrs";

export type GetReaderQueryPayload = {
  publicKey: string;
};

export type GetReaderQueryResult = {
  id: string;
  publicKey: string;
  roomId: string;
  status: string;
  description: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
};

export class GetReaderQuery implements IQuery {
  constructor(public readonly payload: GetReaderQueryPayload) {}
}
