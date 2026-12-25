import { error } from "@yasa/nest-error";

export const DEVICE_NOT_FOUND = error()
  .code("device.not_found")
  .category("not_found")
  .message("Device not found")
  .build();

export const ROOM_NOT_FOUND = error()
  .code("device.room.not_found")
  .category("not_found")
  .message("Room not found")
  .build();

export const SESSION_ALREADY_USED = error()
  .code("device.access.session_used")
  .category("auth")
  .message("Access session already used")
  .build();

export const SESSION_EXPIRED = error()
  .code("device.access.session_expired")
  .category("auth")
  .message("Access session expired")
  .build();

export const INVALID_PAYLOAD = error()
  .code("device.access.invalid_payload")
  .category("auth")
  .message("Invalid payload")
  .build();

export const ROOM_NOT_ACCESSIBLE = error()
  .code("device.access.room_not_accessible")
  .category("forbidden")
  .message("Room is not accessible at this time")
  .build();

export const READER_NOT_FOUND = error()
  .code("reader.not_found")
  .category("not_found")
  .message("Reader not found")
  .build();

export const DEVICE_ALREADY_REVOKED = error()
  .code("device.already_revoked")
  .category("conflict")
  .message("Device has already been revoked")
  .build();

export const SELF_REVOKE_SIGNATURE_EXPIRED = error()
  .code("device.self_revoke.signature_expired")
  .category("validation")
  .message("Self-revoke signature timestamp is missing, malformed, or outside the accepted window")
  .build();

export const DEVICE_UNLOCK_REQUEST_NOT_FOUND = error()
  .code("device.unlock_request.not_found")
  .category("not_found")
  .message("Device unlock request not found")
  .build();
