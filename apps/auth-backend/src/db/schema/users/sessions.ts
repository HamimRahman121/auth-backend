import { sql } from "drizzle-orm";
import { pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { users } from "./users";

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  sessionTokenHash: varchar("session_token_hash", { length: 64 }).notNull().unique(),
  previousSessionTokenHash: varchar("previous_session_token_hash", { length: 64 }).unique(),
  previousTokenExpiresAt: timestamp("previous_token_expires_at", { withTimezone: true }),
  csrfTokenHash: varchar("csrf_token_hash", { length: 64 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastActiveAt: timestamp("last_active_at", { withTimezone: true }).notNull().defaultNow(),
  lastRotatedAt: timestamp("last_rotated_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true })
    .notNull()
    .default(sql`now() + interval '8 hours'`),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
});