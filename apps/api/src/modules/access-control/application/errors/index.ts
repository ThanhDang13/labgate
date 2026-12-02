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
