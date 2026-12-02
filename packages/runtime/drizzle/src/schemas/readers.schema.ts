import { pgTable, uuid, text, jsonb, index } from "drizzle-orm/pg-core";
import { asPgEnum, timestamps } from "./helper.schema";
import { rooms } from "./rooms.schema";
import { deviceStatusEnum } from "./devices.schema";
import { type DeviceStatus } from "@labgate/shared";

export const readers = pgTable("readers", {
  id: uuid("id").primaryKey().defaultRandom(),
  publicKey: text("public_key").notNull().unique(),
  roomId: uuid("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  status: deviceStatusEnum("status").notNull().default("ACTIVE").$type<DeviceStatus>(),
  description: text("description"),
  metadata: jsonb("metadata"),
  ...timestamps
}, (table) => [
  index("idx_readers_public_key").on(table.publicKey),
  index("idx_readers_room_id").on(table.roomId)
]);

export type Reader = typeof readers.$inferSelect;
export type NewReader = typeof readers.$inferInsert;
