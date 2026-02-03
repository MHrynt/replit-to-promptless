import { users, habits, logs, type User, type InsertUser, type Habit, type InsertHabit, type Log, type InsertLog, type HabitWithLogs } from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // Auth (from replit auth integration)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: InsertUser): Promise<User>;

  // Habits
  getHabits(userId: string): Promise<HabitWithLogs[]>;
  getHabit(id: number): Promise<HabitWithLogs | undefined>;
  createHabit(userId: string, habit: InsertHabit): Promise<Habit>;
  updateHabit(id: number, habit: Partial<InsertHabit>): Promise<Habit>;
  deleteHabit(id: number): Promise<void>;

  // Logs
  createLog(log: InsertLog): Promise<Log>;
  getLogs(habitId: number): Promise<Log[]>;
  deleteLog(id: number): Promise<void>;
  getLog(id: number): Promise<Log | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Habits
  async getHabits(userId: string): Promise<HabitWithLogs[]> {
    const userHabits = await db.select().from(habits).where(and(eq(habits.userId, userId), eq(habits.isActive, true)));
    
    // Fetch logs for these habits
    // Alternatively, could use a join, but separate queries are fine for now
    const results: HabitWithLogs[] = [];
    for (const habit of userHabits) {
      const habitLogs = await db.select().from(logs).where(eq(logs.habitId, habit.id)).orderBy(desc(logs.completedAt));
      results.push({ ...habit, logs: habitLogs });
    }
    return results;
  }

  async getHabit(id: number): Promise<HabitWithLogs | undefined> {
    const [habit] = await db.select().from(habits).where(eq(habits.id, id));
    if (!habit) return undefined;
    
    const habitLogs = await db.select().from(logs).where(eq(logs.habitId, habit.id)).orderBy(desc(logs.completedAt));
    return { ...habit, logs: habitLogs };
  }

  async createHabit(userId: string, habit: InsertHabit): Promise<Habit> {
    const [newHabit] = await db.insert(habits).values({ ...habit, userId }).returning();
    return newHabit;
  }

  async updateHabit(id: number, updates: Partial<InsertHabit>): Promise<Habit> {
    const [updatedHabit] = await db
      .update(habits)
      .set(updates)
      .where(eq(habits.id, id))
      .returning();
    return updatedHabit;
  }

  async deleteHabit(id: number): Promise<void> {
    // Soft delete
    await db.update(habits).set({ isActive: false }).where(eq(habits.id, id));
  }

  // Logs
  async createLog(log: InsertLog): Promise<Log> {
    const [newLog] = await db.insert(logs).values(log).returning();
    return newLog;
  }

  async getLogs(habitId: number): Promise<Log[]> {
    return await db.select().from(logs).where(eq(logs.habitId, habitId)).orderBy(desc(logs.completedAt));
  }
  
  async deleteLog(id: number): Promise<void> {
    await db.delete(logs).where(eq(logs.id, id));
  }

  async getLog(id: number): Promise<Log | undefined> {
    const [log] = await db.select().from(logs).where(eq(logs.id, id));
    return log;
  }
}

export const storage = new DatabaseStorage();
// Re-export authStorage for the auth integration to work
export const authStorage = storage;
