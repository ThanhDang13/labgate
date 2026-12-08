import { pgTable, text, pgEnum, integer, uuid } from "drizzle-orm/pg-core";
import { timestamps, ISO8601Timestamp, asPgEnum } from "./helper.schema";
import { PASSWORD_RESET_TOKEN_STATUS, type PasswordResetTokenStatus } from "@labgate/shared";
import { users } from "./users.schema";

export const passwordResetTokenStatusEnum = pgEnum(
  "password_reset_token_status",
  asPgEnum(Object.values(PASSWORD_RESET_TOKEN_STATUS))
);

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, {
      onDelete: "cascade"
    }),
  code: text("code").notNull(),
  status: passwordResetTokenStatusEnum("status")
    .notNull()
    .default(PASSWORD_RESET_TOKEN_STATUS.PENDING)
    .$type<PasswordResetTokenStatus>(),
  attemptCount: integer("attempt_count").notNull().default(0),
  expiresAt: ISO8601Timestamp("expires_at", { withTimezone: true }),
  ...timestamps
});
