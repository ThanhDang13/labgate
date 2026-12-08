import type { Role } from "@labgate/shared";
import { ROLES } from "@labgate/shared";
import { pgTable, text, uuid, pgEnum, boolean } from "drizzle-orm/pg-core";
import { asPgEnum, timestamps } from "../schemas/helper.schema";

export const roleEnum = pgEnum("role", asPgEnum(Object.values(ROLES)));

// ------------------- users -------------------

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  studentId: text("student_id").unique(),
  fullname: text("full_name").notNull(),
  password: text("password").notNull(),
  role: roleEnum("role").notNull().default(ROLES.STUDENT).$type<Role>(),
  isActive: boolean("is_active").notNull().default(true),
  canRegisterDevice: boolean("can_register_device").notNull().default(true),
  ...timestamps
});
