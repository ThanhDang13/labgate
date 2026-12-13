import { IQuery } from "@nestjs/cqrs";

export type GetMeQueryPayload = {
  userId: string; // From JWT, always the caller
};

export type GetMeQueryResult = {
  id: string;
  email: string;
  fullname: string;
  role: string;
  studentId?: string;
};

export class GetMeQuery implements IQuery {
  constructor(public readonly payload: GetMeQueryPayload) {}
}
