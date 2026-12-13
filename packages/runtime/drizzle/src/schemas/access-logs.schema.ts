import { pgTable, uuid, text, pgEnum } from "drizzle-orm/pg-core";
import { ACCESS_DECISION, type AccessDecision } from "@labgate/shared";
import { asPgEnum, timestamps, ISO8601Timestamp } from "./helper.schema";
import { devices } from "./devices.schema";
import { users } from "./users.schema";
import { rooms } from "./rooms.schema";

export const accessDecisionEnum = pgEnum(
  "access_decision",
  asPgEnum(Object.values(ACCESS_DECISION))
);

export const accessLogs = pgTable("access_logs", {
  id: uuid("id").primaryKey(),
  deviceId: uuid("device_id")
    .notNull()
    .references(() => devices.id, { onDelete: "cascade" }),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  roomId: uuid("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  decision: accessDecisionEnum("decision").notNull().$type<AccessDecision>(),
  reason: text("reason"),
  reasonCode: text("reason_code"),
  timestamp: ISO8601Timestamp("timestamp", { withTimezone: true }).notNull(),
  ...timestamps
});

export type AccessLog = typeof accessLogs.$inferSelect;
export type NewAccessLog = typeof accessLogs.$inferInsert;
