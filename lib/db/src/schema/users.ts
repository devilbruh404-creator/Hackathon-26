import { pgTable, text, serial, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const userRoleEnum = pgEnum("user_role", ["admin", "participant"]);
export const departmentEnum = pgEnum("department", ["CS", "IT", "EC", "Mechanical", "Civil", "Others"]);
export const yearOfStudyEnum = pgEnum("year_of_study", ["1st", "2nd", "3rd", "4th", "Alumni"]);

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  hashedPassword: text("hashed_password").notNull(),
  fullName: text("full_name").notNull(),
  phone: text("phone"),
  registrationNumber: text("registration_number"),
  department: departmentEnum("department"),
  yearOfStudy: yearOfStudyEnum("year_of_study"),
  role: userRoleEnum("role").notNull().default("participant"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
