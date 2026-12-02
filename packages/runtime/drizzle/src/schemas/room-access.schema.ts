import { pgTable, uuid } from "drizzle-orm/pg-core";
import { timestamps, ISO8601Timestamp } from "./helper.schema";
import { users } from "./users.schema";
import { rooms } from "./rooms.schema";

export const roomAccess = pgTable("room_access", {
  id: uuid("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  roomId: uuid("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  grantedBy: uuid("granted_by")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),
  expiresAt: ISO8601Timestamp("expires_at", { withTimezone: true }),
  ...timestamps
});

export type RoomAccess = typeof roomAccess.$inferSelect;
export type NewRoomAccess = typeof roomAccess.$inferInsert;
