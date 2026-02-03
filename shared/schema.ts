import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
import { users } from "./models/auth";

export * from "./models/auth";

export const habits = pgTable("habits", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  frequency: text("frequency", { enum: ["daily", "weekly"] }).notNull().default("daily"),
  targetCount: integer("target_count").notNull().default(1),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const logs = pgTable("logs", {
  id: serial("id").primaryKey(),
  habitId: integer("habit_id").notNull().references(() => habits.id),
  completedAt: timestamp("completed_at").notNull().defaultNow(),
  notes: text("notes"),
});

export const habitsRelations = relations(habits, ({ one, many }) => ({
  user: one(users, {
    fields: [habits.userId],
    references: [users.id],
  }),
  logs: many(logs),
}));

export const logsRelations = relations(logs, ({ one }) => ({
  habit: one(habits, {
    fields: [logs.habitId],
    references: [habits.id],
  }),
}));

export const insertHabitSchema = createInsertSchema(habits).omit({ id: true, userId: true, createdAt: true });
export const insertLogSchema = createInsertSchema(logs).omit({ id: true, habitId: true });

export type Habit = typeof habits.$inferSelect;
export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type Log = typeof logs.$inferSelect;
export type InsertLog = z.infer<typeof insertLogSchema>;

export type CreateHabitRequest = InsertHabit;
export type UpdateHabitRequest = Partial<InsertHabit>;
export type LogCompletionRequest = InsertLog;
