import assert from "node:assert/strict";
import test from "node:test";
import { isWithinRoomOperatingHours } from "../src/modules/access-control/domain/services/room-operating-hours.ts";

const within = (iso) => isWithinRoomOperatingHours(new Date(iso), "06:30", "18:30");

test("09:13 Vietnam time is in hours even with a UTC server", () => {
  assert.equal(within("2026-12-21T02:13:07Z"), true);
  assert.equal(within("2026-12-21T09:13:07+07:00"), true);
});

test("Vietnam opening and closing minutes remain inclusive; outside minutes are denied", () => {
  assert.equal(within("2026-12-20T23:29:59Z"), false);
  assert.equal(within("2026-12-20T23:30:00Z"), true);
  assert.equal(within("2026-12-21T11:30:59Z"), true);
  assert.equal(within("2026-12-21T11:31:00Z"), false);
});

test("Vietnam midnight is 00:00 on the next calendar day", () => {
  const midnight = new Date("2026-12-20T17:00:00Z");
  assert.equal(isWithinRoomOperatingHours(midnight, "00:00", "00:05"), true);
  assert.equal(isWithinRoomOperatingHours(midnight, "23:00", "23:59"), false);
});

test("No hours configured still means unrestricted; invalid time with a schedule is denied", () => {
  assert.equal(isWithinRoomOperatingHours(new Date("2026-12-21T02:13:07Z"), null, null), true);
  assert.equal(within("invalid"), false);
});
