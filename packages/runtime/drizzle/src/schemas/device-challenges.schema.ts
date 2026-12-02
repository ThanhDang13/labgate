import { pgTable, text, uuid, pgEnum, integer } from "drizzle-orm/pg-core";
import { asPgEnum, timestamps, ISO8601Timestamp } from "./helper.schema";
import { users } from "./users.schema";
import { CHALLENGE_STATUS, type ChallengeStatus } from "@labgate/shared";

export const challengeStatusEnum = pgEnum(
  "challenge_status",
  asPgEnum(Object.values(CHALLENGE_STATUS))
);

// ------------------- device_challenges -------------------

export const deviceChallenges = pgTable("device_challenges", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  nonce: text("nonce").notNull().unique(),
  status: challengeStatusEnum("status").notNull().default(CHALLENGE_STATUS.PENDING).$type<ChallengeStatus>(),
  attemptCount: integer("attempt_count").notNull().default(0),
  expiresAt: ISO8601Timestamp("expires_at", { withTimezone: true }).notNull(),
  ...timestamps
});
