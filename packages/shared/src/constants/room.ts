export const ROOM_STATUS = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
  MAINTENANCE: "MAINTENANCE"
} as const;

export const ACCESS_SESSION_STATUS = {
  PENDING: "PENDING",
  USED: "USED",
  EXPIRED: "EXPIRED"
} as const;

export const ACCESS_DECISION = {
  GRANTED: "GRANTED",
  DENIED: "DENIED"
} as const;
