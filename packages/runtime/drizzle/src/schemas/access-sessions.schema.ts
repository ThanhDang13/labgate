import { pgTable, uuid, pgEnum, text } from "drizzle-orm/pg-core";
import { ACCESS_SESSION_STATUS, type AccessSessionStatus } from "@labgate/shared";
import { asPgEnum, timestamps, ISO8601Timestamp } from "./helper.schema";
import { devices } from "./devices.schema";
import { rooms } from "./rooms.schema";
import { readers } from "./readers.schema";

export const accessSessionStatusEnum = pgEnum(
  "access_session_status",
  asPgEnum(Object.values(ACCESS_SESSION_STATUS))
);

export const accessSessions = pgTable("access_sessions", {
  id: uuid("id").primaryKey(),
  readerId: uuid("reader_id").references(() => readers.id, { onDelete: "cascade" }),
  deviceId: uuid("device_id").references(() => devices.id, { onDelete: "cascade" }),
  roomId: uuid("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  nonce: text("nonce").notNull().unique(),
  timestamp: ISO8601Timestamp("timestamp", { withTimezone: true }).notNull(),
  status: accessSessionStatusEnum("status").notNull().default(ACCESS_SESSION_STATUS.PENDING).$type<AccessSessionStatus>(),
  expiresAt: ISO8601Timestamp("expires_at", { withTimezone: true }).notNull(),
  ...timestamps
});

export type AccessSession = typeof accessSessions.$inferSelect;
export type NewAccessSession = typeof accessSessions.$inferInsert;
