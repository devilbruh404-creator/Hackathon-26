import { pgTable, text, serial, timestamp, integer, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const trackEnum = pgEnum("track", ["Web Dev", "Mobile App", "AI/ML", "IoT", "Blockchain", "Open Innovation"]);
export const experienceLevelEnum = pgEnum("experience_level", ["Beginner", "Intermediate", "Advanced"]);
export const tshirtSizeEnum = pgEnum("tshirt_size", ["XS", "S", "M", "L", "XL", "XXL"]);
export const registrationStatusEnum = pgEnum("registration_status", ["pending", "confirmed", "rejected", "checked_in"]);

export const registrationsTable = pgTable("registrations", {
  id: serial("id").primaryKey(),
  registrationId: text("registration_id").notNull().unique(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  teamName: text("team_name").notNull().unique(),
  teamSize: integer("team_size").notNull().default(1),
  track: trackEnum("track").notNull(),
  memberEmails: text("member_emails").array().notNull().default([]),
  experienceLevel: experienceLevelEnum("experience_level").notNull(),
  previousHackathon: boolean("previous_hackathon").notNull().default(false),
  dietaryRestrictions: text("dietary_restrictions").array().notNull().default([]),
  tshirtSize: tshirtSizeEnum("tshirt_size").notNull(),
  status: registrationStatusEnum("status").notNull().default("pending"),
  qrCode: text("qr_code"),
  checkinAt: timestamp("checkin_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertRegistrationSchema = createInsertSchema(registrationsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertRegistration = z.infer<typeof insertRegistrationSchema>;
export type Registration = typeof registrationsTable.$inferSelect;
