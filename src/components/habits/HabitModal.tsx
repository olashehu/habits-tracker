"use client";

import { useState, useEffect, type MouseEvent } from "react";
import { Habit } from "@/src/types/habits";
import { validateHabitName } from "@/src/lib/validators";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (habit: Habit) => void;
  existingHabit?: Habit;
  userId: string;
};

export default function HabitFormModal({
  isOpen,
  onClose,
  onSave,
  existingHabit,
  userId,
}: Props) {
  const [name, setName] = useState(existingHabit?.name || "");
  const [description, setDescription] = useState(
    existingHabit?.description || "",
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setName(existingHabit?.name || "");
      setDescription(existingHabit?.description || "");
      setError(null);
    }
  }, [isOpen, existingHabit]);

  const handleOverlayClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const isEdit = Boolean(existingHabit);

  const handleSubmit = () => {
    const result = validateHabitName(name);

    if (!result.valid) {
      setError(result.error);
      return;
    }

    const now = new Date().toISOString();

    const habit: Habit = isEdit
      ? {
          ...existingHabit!,
          name: result.value,
          description,
        }
      : {
          id: crypto.randomUUID(),
          userId,
          name: result.value,
          description,
          frequency: "daily",
          createdAt: now,
          completions: [],
        };

    onSave(habit);
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity duration-300"
      onClick={handleOverlayClick}
    >
      <div
        className="relative mx-4 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
          aria-label="Close modal"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-slate-100">
          {isEdit ? "Edit Habit" : "Create New Habit"}
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Habit Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              placeholder="e.g., Drink water"
              data-testid="habit-name-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              placeholder="Optional description..."
              data-testid="habit-description-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Frequency
            </label>
            <select
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              disabled
              data-testid="habit-frequency-select"
            >
              <option value="daily">Daily</option>
            </select>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Currently only daily habits are supported.
            </p>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-200">
              {error}
            </div>
          )}
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 dark:bg-sky-600 dark:hover:bg-sky-700"
            data-testid="habit-save-button"
          >
            {isEdit ? "Update Habit" : "Create Habit"}
          </button>
        </div>
      </div>
    </div>
  );
}
