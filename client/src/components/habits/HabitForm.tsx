import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertHabitSchema } from "@shared/schema";
import type { InsertHabit } from "@shared/routes";
import { useCreateHabit, useUpdateHabit } from "@/hooks/use-habits";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

interface HabitFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habit?: InsertHabit & { id?: number }; // For edit mode
}

export function HabitForm({ open, onOpenChange, habit }: HabitFormProps) {
  const createMutation = useCreateHabit();
  const updateMutation = useUpdateHabit();
  const isEditing = !!habit?.id;
  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm<InsertHabit>({
    resolver: zodResolver(insertHabitSchema),
    defaultValues: {
      title: "",
      description: "",
      frequency: "daily",
      targetCount: 1,
      isActive: true,
      ...habit,
    },
  });

  // Reset form when opening for create, or populate for edit
  useEffect(() => {
    if (open) {
      if (habit) {
        form.reset(habit);
      } else {
        form.reset({
          title: "",
          description: "",
          frequency: "daily",
          targetCount: 1,
          isActive: true,
        });
      }
    }
  }, [open, habit, form]);

  const onSubmit = (data: InsertHabit) => {
    if (isEditing && habit?.id) {
      updateMutation.mutate({ id: habit.id, ...data }, {
        onSuccess: () => onOpenChange(false)
      });
    } else {
      createMutation.mutate(data, {
        onSuccess: () => onOpenChange(false)
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display font-bold">
            {isEditing ? "Edit Habit" : "New Habit"}
          </DialogTitle>
          <DialogDescription>
            {isEditing 
              ? "Update your habit details below." 
              : "What new habit do you want to build today?"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-foreground">Habit Title</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g. Morning Meditation" 
                      className="rounded-xl border-border focus:ring-primary/20" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Why is this important to you?" 
                      className="resize-none rounded-xl"
                      value={field.value || ""} 
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="frequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Frequency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="rounded-xl">
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="targetCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Times per {form.watch("frequency") === 'daily' ? 'day' : 'week'}</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min={1} 
                        className="rounded-xl"
                        {...field}
                        onChange={e => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isPending}
                className="rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25"
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? "Save Changes" : "Create Habit"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
