// Room schedules are wall-clock times in Vietnam, not the API host's time zone.
const roomLocalClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23"
});

export function isWithinRoomOperatingHours(
  timestamp: Date,
  start: string | null,
  end: string | null
): boolean {
  if (!start || !end) return true;
  if (!Number.isFinite(timestamp.getTime())) return false;

  const time = roomLocalClock.format(timestamp);
  return start <= time && time <= end;
}
