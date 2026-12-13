import { DeviceUnlockRequest } from "@labgate/api/modules/access-control/domain/entities/device-unlock-request";
import { DeviceUnlockRequestId } from "@labgate/api/modules/access-control/domain/value-objects/device-unlock-request-id";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";

export const DEVICE_UNLOCK_REQUEST_REPOSITORY = Symbol("DEVICE_UNLOCK_REQUEST_REPOSITORY");

export interface DeviceUnlockRequestRepository {
  save(request: DeviceUnlockRequest): Promise<void>;
  findById(id: DeviceUnlockRequestId): Promise<DeviceUnlockRequest | null>;
  findPendingByUserId(userId: UserId): Promise<DeviceUnlockRequest | null>;
}
