import { useState, useMemo } from "react";
import { format } from "date-fns";
import { useHabits } from "@/hooks/use-habits";
import { useAuth } from "@/hooks/use-auth";
import { Header } from "@/components/layout/Header";
import { HabitCard } from "@/components/habits/HabitCard";
import { HabitForm } from "@/components/habits/HabitForm";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trophy, Calendar } from "lucide-react";
import type { HabitWithLogs } from "@shared/routes";

const QUOTES = [
  "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
  "Small daily improvements are the key to staggering long-term results.",
  "Success is the product of daily habits—not once-in-a-lifetime transformations.",
  "The only way to do great work is to love what you do.",
  "Your future is created by what you do today, not tomorrow."
];

export default function Dashboard() {
  const { user } = useAuth();
  const { data: habits, isLoading } = useHabits();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitWithLogs | undefined>(undefined);

  const quote = useMemo(() => QUOTES[Math.floor(Math.random() * QUOTES.length)], []);
  const today = format(new Date(), "EEEE, MMMM do");

  const activeHabits = habits?.filter(h => h.isActive) || [];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 md:py-12">
        {/* Welcome Section */}
        <section className="mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-muted-foreground font-medium flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4" /> {today}
              </p>
              <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">
                Hello, {user?.firstName || 'Friend'} 👋
              </h1>
            </div>
            
            <div className="hidden md:block max-w-md text-right">
              <p className="text-sm text-muted-foreground italic">"{quote}"</p>
            </div>
          </div>

          <div className="bg-primary/5 border border-primary/10 rounded-2xl p-6 flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-full text-primary">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Keep it up!</h3>
              <p className="text-sm text-muted-foreground">You have {activeHabits.length} active habits to track today.</p>
            </div>
            <Button 
              onClick={() => { setEditingHabit(undefined); setIsCreateOpen(true); }}
              className="ml-auto rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25"
            >
              <Plus className="w-5 h-5 mr-1" /> New Habit
            </Button>
          </div>
        </section>

        {/* Habits Grid */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold font-display">My Habits</h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-40 rounded-2xl border border-border/50 bg-card p-5">
                  <Skeleton className="h-6 w-3/4 mb-4" />
                  <Skeleton className="h-4 w-1/4 mb-8" />
                  <Skeleton className="h-2 w-full rounded-full" />
                </div>
              ))}
            </div>
          ) : activeHabits.length === 0 ? (
            <div className="text-center py-20 bg-secondary/20 rounded-3xl border border-dashed border-border">
              <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                <Plus className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-bold mb-2">No habits yet</h3>
              <p className="text-muted-foreground mb-6 max-w-xs mx-auto">Start small. Add your first habit and begin your journey.</p>
              <Button onClick={() => setIsCreateOpen(true)} variant="outline">Create Habit</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeHabits.map(habit => (
                <HabitCard 
                  key={habit.id} 
                  habit={habit} 
                  onEdit={(h) => { setEditingHabit(h); setIsCreateOpen(true); }}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Create/Edit Dialog */}
      <HabitForm 
        open={isCreateOpen} 
        onOpenChange={(open) => {
          setIsCreateOpen(open);
          if (!open) setEditingHabit(undefined);
        }}
        habit={editingHabit}
      />
    </div>
  );
}
