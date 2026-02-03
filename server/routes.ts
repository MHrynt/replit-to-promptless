import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // Helper middleware to get current user ID
  // Note: setupAuth populates req.user.claims.sub with the user ID
  const requireAuth = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) {
      return next();
    }
    res.status(401).json({ message: "Unauthorized" });
  };

  // Habits routes
  app.get(api.habits.list.path, requireAuth, async (req, res) => {
    const userId = (req as any).user.claims.sub;
    let habits = await storage.getHabits(userId);
    
    // Seed default habits if user has none
    if (habits.length === 0) {
      const defaults = [
        { title: "Drink Water", description: "Stay hydrated! Aim for 8 glasses.", frequency: "daily", targetCount: 8, isActive: true },
        { title: "Read 30 mins", description: "Read a book or article.", frequency: "daily", targetCount: 1, isActive: true },
        { title: "Exercise", description: "Go for a run or hit the gym.", frequency: "weekly", targetCount: 3, isActive: true },
      ];
      
      for (const d of defaults) {
        await storage.createHabit(userId, d as any);
      }
      habits = await storage.getHabits(userId);
    }
    
    res.json(habits);
  });

  app.get(api.habits.get.path, requireAuth, async (req, res) => {
    const userId = (req as any).user.claims.sub;
    const habit = await storage.getHabit(Number(req.params.id));
    
    if (!habit) {
      return res.status(404).json({ message: "Habit not found" });
    }
    if (habit.userId !== userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    res.json(habit);
  });

  app.post(api.habits.create.path, requireAuth, async (req, res) => {
    const userId = (req as any).user.claims.sub;
    try {
      const input = api.habits.create.input.parse(req.body);
      const habit = await storage.createHabit(userId, input);
      res.status(201).json(habit);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.habits.update.path, requireAuth, async (req, res) => {
    const userId = (req as any).user.claims.sub;
    const id = Number(req.params.id);
    const habit = await storage.getHabit(id);

    if (!habit) {
      return res.status(404).json({ message: "Habit not found" });
    }
    if (habit.userId !== userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      const input = api.habits.update.input.parse(req.body);
      const updated = await storage.updateHabit(id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.habits.delete.path, requireAuth, async (req, res) => {
    const userId = (req as any).user.claims.sub;
    const id = Number(req.params.id);
    const habit = await storage.getHabit(id);

    if (!habit) {
      return res.status(404).json({ message: "Habit not found" });
    }
    if (habit.userId !== userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    await storage.deleteHabit(id);
    res.status(204).send();
  });

  // Logs routes
  app.post(api.habits.log.path, requireAuth, async (req, res) => {
    const userId = (req as any).user.claims.sub;
    const habitId = Number(req.params.id);
    const habit = await storage.getHabit(habitId);

    if (!habit) {
      return res.status(404).json({ message: "Habit not found" });
    }
    if (habit.userId !== userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      // Ensure the log is for the correct habit
      const input = api.habits.log.input.parse({ ...req.body, habitId });
      const log = await storage.createLog(input);
      res.status(201).json(log);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.habits.deleteLog.path, requireAuth, async (req, res) => {
    const userId = (req as any).user.claims.sub;
    const id = Number(req.params.id);
    
    // We need to fetch the log first to check habit ownership
    const log = await storage.getLog(id);
    if (!log) {
      return res.status(404).json({ message: "Log not found" });
    }

    const habit = await storage.getHabit(log.habitId);
    if (!habit || habit.userId !== userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    await storage.deleteLog(id);
    res.status(204).send();
  });

  return httpServer;
}
