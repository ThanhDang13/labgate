import type { CHALLENGE_STATUS, DEVICE_STATUS, DEVICE_UNLOCK_REQUEST_STATUS } from "../constants";

export type ChallengeStatus = (typeof CHALLENGE_STATUS)[keyof typeof CHALLENGE_STATUS];

export type DeviceStatus = (typeof DEVICE_STATUS)[keyof typeof DEVICE_STATUS];

export type DeviceUnlockRequestStatus =
  (typeof DEVICE_UNLOCK_REQUEST_STATUS)[keyof typeof DEVICE_UNLOCK_REQUEST_STATUS];
