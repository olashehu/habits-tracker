"use client";

import { Habit } from "@/src/types/habits";
import { getHabitSlug } from "@/src/lib/slug";
import { calculateCurrentStreak } from "@/src/lib/streak";

interface HabitCardProps {
  habit: Habit;
  onEdit: (habit: Habit) => void;
  onDelete: (habitId: string) => void;
  onToggleCompletion: (habitId: string) => void;
}

const HabitCard = ({
  habit,
  onEdit,
  onDelete,
  onToggleCompletion,
}: HabitCardProps) => {
  const today = new Date().toISOString().split("T")[0];
  const isCompletedToday = habit.completions.includes(today);
  const slug = getHabitSlug(habit.name);
  const streak = calculateCurrentStreak(habit.completions);

  return (
    <div
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700/80 dark:bg-slate-900"
      data-testid={`habit-card-${slug}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
            Daily Habit
          </p>
          <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">
            {slug}
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onToggleCompletion(habit.id)}
            className={`rounded-full px-3 py-1 text-xs font-semibold text-nowrap cursor-pointer ${
              isCompletedToday
                ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200"
                : "bg-gray-100 text-gray-800 dark:bg-gray-700/20 dark:text-gray-300"
            }`}
            data-testid={`habit-complete-${slug}`}
          >
            {isCompletedToday ? "Done" : "Mark as Done"}
          </button>
          <span
            className=" bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800 dark:bg-sky-900/20 dark:text-sky-200"
            data-testid={`habit-card${slug}`}
          >
            {/* {habit.frequency} */}
            🔥 {streak} {streak === 1 ? "day" : "days"}
          </span>
        </div>
      </div>

      <p
        className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300"
        data-testid={`habit-card-${slug}`}
      >
        {habit.description || "No description provided."}
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl px-4 py-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <span className="block text-xs uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Created
          </span>
          <span
            className="mt-1 block font-medium"
            data-testid={`habit-card-${slug}`}
          >
            {new Date(habit.createdAt).toLocaleDateString()}
          </span>
        </div>

        <div className="rounded-2xl px-4 py-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <span className="block text-xs uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Completions
          </span>
          <span
            className="mt-1 block font-medium"
            data-testid={`habit-card-${slug}`}
          >
            {habit.completions.length}
          </span>
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <button
          onClick={() => onEdit(habit)}
          className="flex-1 rounded-lg bg-blue-500 px-3 py-2 text-sm font-medium text-white hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 cursor-pointer"
          data-testid={`habit-card-${slug}`}
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(habit.id)}
          className="flex-1 cursor-pointer rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700"
          data-testid={`habit-card-${slug}`}
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default HabitCard;
