import { type HabitWithLogs } from "@shared/routes";
import { format, isSameDay, isSameWeek, startOfDay, startOfWeek, subDays } from "date-fns";
import { motion } from "framer-motion";
import { Check, Flame, MoreVertical, Plus } from "lucide-react";
import { useMemo } from "react";
import { useLogHabit, useDeleteHabit } from "@/hooks/use-habits";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface HabitCardProps {
  habit: HabitWithLogs;
  onEdit: (habit: HabitWithLogs) => void;
}

export function HabitCard({ habit, onEdit }: HabitCardProps) {
  const logMutation = useLogHabit();
  const deleteMutation = useDeleteHabit();
  const { toast } = useToast();

  // Determine completion count for current period
  const currentCount = useMemo(() => {
    const today = new Date();
    if (habit.frequency === "daily") {
      return habit.logs.filter(log => isSameDay(new Date(log.completedAt), today)).length;
    } else {
      return habit.logs.filter(log => isSameWeek(new Date(log.completedAt), today)).length;
    }
  }, [habit.logs, habit.frequency]);

  // Calculate streak (simplified for daily habits)
  const streak = useMemo(() => {
    if (habit.frequency !== "daily") return 0; // Weekly streaks logic is complex, skipping for simplicity
    
    let currentStreak = 0;
    const sortedLogs = [...habit.logs].sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
    
    // Check if done today
    const today = startOfDay(new Date());
    let checkDate = today;
    
    // If not done today yet, check starting from yesterday to keep streak alive
    const doneToday = sortedLogs.some(l => isSameDay(new Date(l.completedAt), today));
    if (!doneToday) {
      checkDate = subDays(today, 1);
    }

    while (true) {
      const logsOnDate = sortedLogs.filter(l => isSameDay(new Date(l.completedAt), checkDate));
      if (logsOnDate.length >= habit.targetCount) {
        currentStreak++;
        checkDate = subDays(checkDate, 1);
      } else {
        break;
      }
    }
    return currentStreak;
  }, [habit.logs, habit.frequency, habit.targetCount]);

  const progressPercentage = Math.min((currentCount / habit.targetCount) * 100, 100);
  const isCompleted = currentCount >= habit.targetCount;

  const handleLog = () => {
    logMutation.mutate({ id: habit.id }, {
      onSuccess: () => {
        if (currentCount + 1 === habit.targetCount) {
          toast({
            title: "Goal Reached! 🎉",
            description: `You completed '${habit.title}' for the ${habit.frequency === 'daily' ? 'day' : 'week'}!`,
            className: "bg-primary text-primary-foreground border-none",
          });
        }
      }
    });
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this habit? This cannot be undone.")) {
      deleteMutation.mutate(habit.id);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      layout
      className={cn(
        "group relative overflow-hidden rounded-2xl bg-card p-5 border border-border/50 shadow-sm transition-all duration-300 hover:shadow-md hover:border-border",
        isCompleted && "bg-secondary/30"
      )}
    >
      {/* Background decoration for completed items */}
      {isCompleted && (
        <div className="absolute top-0 right-0 p-12 -mr-8 -mt-8 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl" />
      )}

      <div className="relative z-10 flex justify-between items-start mb-4">
        <div>
          <h3 className={cn(
            "font-display font-bold text-lg text-foreground leading-tight",
            isCompleted && "text-primary"
          )}>
            {habit.title}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {habit.frequency}
            </span>
            {streak > 1 && (
              <div className="flex items-center text-xs font-bold text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full">
                <Flame className="w-3 h-3 mr-1 fill-current" />
                {streak} day streak
              </div>
            )}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <MoreVertical className="w-4 h-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl">
            <DropdownMenuItem onClick={() => onEdit(habit)}>Edit Habit</DropdownMenuItem>
            <DropdownMenuItem onClick={handleDelete} className="text-destructive">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="relative z-10">
        <div className="flex justify-between items-end mb-2">
          <span className="text-sm font-medium text-muted-foreground">
            {currentCount} <span className="text-muted-foreground/60">/ {habit.targetCount}</span>
          </span>
          <Button
            onClick={handleLog}
            disabled={logMutation.isPending}
            size="sm"
            className={cn(
              "rounded-full h-8 px-3 transition-all duration-300",
              isCompleted 
                ? "bg-primary/20 text-primary hover:bg-primary/30" 
                : "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105 shadow-lg shadow-primary/20"
            )}
          >
            {isCompleted ? (
              <>
                <Check className="w-4 h-4 mr-1" /> Done
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-1" /> Log
              </>
            )}
          </Button>
        </div>

        <Progress 
          value={progressPercentage} 
          className="h-2.5 rounded-full bg-secondary"
          // Custom styles can be added to the Indicator via child selector in globals or by modifying the component
          // shadcn Progress component usually allows className customization
        />
      </div>
    </motion.div>
  );
}
