import { Query } from "@nestjs/cqrs";

export type GetUserQueryPayload = {
  userId: string;
};

export type GetUserQueryResult = {
  id: string;
  email: string;
  fullname: string;
  role: string;
  isActive: boolean;
  canRegisterDevice: boolean;
  studentId?: string;
  createdAt: string;
  updatedAt: string;
};

export class GetUserQuery extends Query<GetUserQueryResult> {
  constructor(public readonly payload: GetUserQueryPayload) {
    super();
  }
}
