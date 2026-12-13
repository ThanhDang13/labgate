import { error } from "@yasa/nest-error";

export const INVALID_PUBLIC_KEY = error()
  .code("device.public_key.invalid")
  .category("validation")
  .message("Invalid ECDSA P-256 public key format")
  .build();

export const INVALID_SIGNATURE = error()
  .code("device.signature.invalid")
  .category("validation")
  .message("Signature verification failed")
  .build();

export const CHALLENGE_EXHAUSTED = error()
  .code("device.challenge.exhausted")
  .category("validation")
  .message("Challenge has exceeded maximum verification attempts")
  .build();

export const CHALLENGE_EXPIRED = error()
  .code("device.challenge.expired")
  .category("validation")
  .message("Challenge has expired")
  .build();

export const CHALLENGE_NOT_FOUND = error()
  .code("device.challenge.not_found")
  .category("not_found")
  .message("Challenge not found")
  .build();

export const INVALID_USER_ID = error()
  .code("device.user_id.invalid")
  .category("validation")
  .message("Invalid user ID format")
  .build();

export const DEVICE_UNLOCK_REQUEST_ALREADY_RESOLVED = error()
  .code("device.unlock_request.already_resolved")
  .category("conflict")
  .message("Device unlock request has already been resolved")
  .build();

export const SESSION_DEVICE_ALREADY_ATTACHED = error()
  .code("session.device.already_attached")
  .category("validation")
  .message("Session already has a device attached")
  .build();
