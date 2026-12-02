import { pgTable, uuid } from "drizzle-orm/pg-core";
import { timestamps } from "./helper.schema";
import { users } from "./users.schema";
import { rooms } from "./rooms.schema";

export const roomManagers = pgTable("room_managers", {
  id: uuid("id").primaryKey(),
  instructorId: uuid("instructor_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  roomId: uuid("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  assignedBy: uuid("assigned_by")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),
  ...timestamps
});

export type RoomManager = typeof roomManagers.$inferSelect;
export type NewRoomManager = typeof roomManagers.$inferInsert;
