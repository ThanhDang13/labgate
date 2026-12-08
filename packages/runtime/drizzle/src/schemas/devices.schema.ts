import { pgTable, text, uuid, pgEnum } from "drizzle-orm/pg-core";
import { asPgEnum, timestamps, ISO8601Timestamp, NullableISO8601Timestamp } from "./helper.schema";
import { users } from "./users.schema";
import { DEVICE_STATUS, type DeviceStatus } from "@labgate/shared";

export const deviceStatusEnum = pgEnum(
  "device_status",
  asPgEnum(Object.values(DEVICE_STATUS))
);

// ------------------- devices -------------------

export const devices = pgTable("devices", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  publicKey: text("public_key").notNull(),
  status: deviceStatusEnum("status").notNull().default("ACTIVE").$type<DeviceStatus>(),
  registeredAt: ISO8601Timestamp("registered_at", { withTimezone: true }).notNull(),
  revokedAt: NullableISO8601Timestamp("revoked_at", { withTimezone: true }),
  ...timestamps
});
