import { Habit } from "@/types/habits";

/**
 * Toggles the completion status of a habit for a specific date.
 * If the date is already in completions, it removes it.
 * If the date is not in completions, it adds it.
 * Returns a new habit object without mutating the original.
 */
export function toggleHabitCompletion(
  habit: Habit,
  date: string = new Date().toISOString().split("T")[0],
): Habit {
  const completions = [...habit.completions];
  const index = completions.indexOf(date);

  if (index >= 0) {
    // Remove the date if it exists
    completions.splice(index, 1);
  } else {
    // Add the date if it doesn't exist
    completions.push(date);
  }

  return {
    ...habit,
    completions,
  };
}
