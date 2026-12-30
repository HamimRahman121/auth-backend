import { sql } from "drizzle-orm";
import { check, pgEnum, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export const userStatus = pgEnum("user_status", ["Pending", "Active"]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 100 }).notNull(),
    email: varchar("email", { length: 254 }).notNull().unique(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    status: userStatus("status").notNull().default("Pending"),
    emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
  },
  (table) => [
    // Emails must be saved trimmed and in lowercase, so one email cannot get two accounts.
    check("users_email_normalized", sql`${table.email} = lower(btrim(${table.email}))`),
  ],
);