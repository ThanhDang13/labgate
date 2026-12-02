import { IQuery } from "@nestjs/cqrs";

export type GetRoomQueryPayload = {
  roomId: string;
  userId: string;
  userRoles: string[];
};

export type GetRoomQueryResult = {
  id: string;
  name: string;
  building: string;
  floor: number;
  status: string;
  requiresExplicitAccess: boolean;
  operatingHoursStart: string | null;
  operatingHoursEnd: string | null;
  createdAt: string;
  updatedAt: string;
};

export class GetRoomQuery implements IQuery {
  constructor(public readonly payload: GetRoomQueryPayload) {}
}
