import { pgTable, uuid, text, integer, boolean, pgEnum } from "drizzle-orm/pg-core";
import { ROOM_STATUS, type RoomStatus } from "@labgate/shared";
import { asPgEnum, timestamps, TimeOfDay } from "./helper.schema";

export const roomStatusEnum = pgEnum(
  "room_status",
  asPgEnum(Object.values(ROOM_STATUS))
);

export const rooms = pgTable("rooms", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  building: text("building").notNull(),
  floor: integer("floor").notNull(),
  requiresExplicitAccess: boolean("requires_explicit_access").notNull().default(false),
  operatingHoursStart: TimeOfDay("operating_hours_start"), // "07:30"
  operatingHoursEnd: TimeOfDay("operating_hours_end"), // "17:00"
  status: roomStatusEnum("status").notNull().default(ROOM_STATUS.ACTIVE).$type<RoomStatus>(),
  ...timestamps
});

export type Room = typeof rooms.$inferSelect;
export type NewRoom = typeof rooms.$inferInsert;
