import { IQuery } from "@nestjs/cqrs";
import type { DeviceUnlockRequestStatus } from "@labgate/shared";

export type GetMyDeviceUnlockRequestQueryPayload = {
  userId: string; // From JWT, always the caller
};

export type GetMyDeviceUnlockRequestQueryResult = {
  requestId: string;
  status: DeviceUnlockRequestStatus;
  requestedAt: string;
  resolvedAt: string | null;
};

export class GetMyDeviceUnlockRequestQuery implements IQuery {
  constructor(public readonly payload: GetMyDeviceUnlockRequestQueryPayload) {}
}
