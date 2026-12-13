import { pgTable, uuid, text, pgEnum, uniqueIndex } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { DEVICE_UNLOCK_REQUEST_STATUS, type DeviceUnlockRequestStatus } from "@labgate/shared";
import { asPgEnum, timestamps, ISO8601Timestamp, NullableISO8601Timestamp } from "./helper.schema";
import { users } from "./users.schema";

export const deviceUnlockRequestStatusEnum = pgEnum(
  "device_unlock_request_status",
  asPgEnum(Object.values(DEVICE_UNLOCK_REQUEST_STATUS))
);

// ------------------- device_unlock_requests -------------------

export const deviceUnlockRequests = pgTable(
  "device_unlock_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: deviceUnlockRequestStatusEnum("status")
      .notNull()
      .default(DEVICE_UNLOCK_REQUEST_STATUS.PENDING)
      .$type<DeviceUnlockRequestStatus>(),
    reason: text("reason"),
    requestedAt: ISO8601Timestamp("requested_at", { withTimezone: true }).notNull(),
    resolvedAt: NullableISO8601Timestamp("resolved_at", { withTimezone: true }),
    resolvedBy: uuid("resolved_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps
  },
  (table) => [
    uniqueIndex("device_unlock_requests_pending_user_idx")
      .on(table.userId)
      .where(sql`status = 'PENDING'`)
  ]
);

export type DeviceUnlockRequestRow = typeof deviceUnlockRequests.$inferSelect;
export type NewDeviceUnlockRequest = typeof deviceUnlockRequests.$inferInsert;
