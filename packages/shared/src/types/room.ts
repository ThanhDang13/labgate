import type { ROOM_STATUS, ACCESS_SESSION_STATUS, ACCESS_DECISION } from "../constants";

export type RoomStatus = (typeof ROOM_STATUS)[keyof typeof ROOM_STATUS];

export type AccessSessionStatus =
  (typeof ACCESS_SESSION_STATUS)[keyof typeof ACCESS_SESSION_STATUS];

export type AccessDecision =
  (typeof ACCESS_DECISION)[keyof typeof ACCESS_DECISION];
