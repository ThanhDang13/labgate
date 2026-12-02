import { DeviceChallenge } from "@labgate/api/modules/access-control/domain/entities";
import { UserId, DeviceChallengeId } from "@labgate/api/modules/access-control/domain/value-objects";

export const DEVICE_CHALLENGE_REPOSITORY = Symbol("DEVICE_CHALLENGE_REPOSITORY");

export interface DeviceChallengeRepository {
  save(challenge: DeviceChallenge): Promise<void>;
  findById(id: DeviceChallengeId): Promise<DeviceChallenge | null>;
  findPendingByUserId(userId: UserId): Promise<DeviceChallenge[]>;
  invalidateAllPendingByUserId(userId: UserId): Promise<void>;
}
