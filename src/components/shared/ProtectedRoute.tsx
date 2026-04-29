/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { getHabits, getSession, saveHabits } from "@/src/lib/storage";
import HabitCard from "@/src/components/habits/HabitCard";
import HabitModal from "@/src/components/habits/HabitModal";
import ConfirmationModal from "@/src/components/shared/ConfirmationModal";
import { Habit } from "@/src/types/habits";

const ProtectedRoute = () => {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [editingHabit, setEditingHabit] = useState<Habit | undefined>(
    undefined,
  );
  const [pendingDeleteHabit, setPendingDeleteHabit] = useState<Habit | null>(
    null,
  );

  // Memoize session to prevent infinite loops
  const session = useMemo(() => getSession(), []);

  useEffect(() => {
    if (!session) {
      router.push("/login");
    } else {
      setHabits(getHabits().filter((habit) => habit.userId === session.userId));
    }
  }, [session?.userId, router]);

  const handleSaveHabit = (habit: Habit) => {
    const allHabits = getHabits();
    const existingIndex = allHabits.findIndex((h) => h.id === habit.id);
    if (existingIndex >= 0) {
      allHabits[existingIndex] = habit;
    } else {
      allHabits.push(habit);
    }
    saveHabits(allHabits);
    // Update local state directly
    setHabits((prevHabits) => {
      const habitIndex = prevHabits.findIndex((h) => h.id === habit.id);
      if (habitIndex >= 0) {
        const updated = [...prevHabits];
        updated[habitIndex] = habit;
        return updated;
      } else {
        return [...prevHabits, habit];
      }
    });
    setEditingHabit(undefined);
    setIsModalOpen(false);
  };

  const handleEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setIsModalOpen(true);
  };

  const handleDelete = (habitId: string) => {
    const habit = habits.find((h) => h.id === habitId);
    if (habit) {
      setPendingDeleteHabit(habit);
    }
  };

  const handleConfirmDelete = () => {
    if (!pendingDeleteHabit) {
      return;
    }

    const allHabits = getHabits();
    const updatedHabits = allHabits.filter(
      (h) => h.id !== pendingDeleteHabit.id,
    );
    saveHabits(updatedHabits);
    setHabits((prevHabits) =>
      prevHabits.filter((h) => h.id !== pendingDeleteHabit.id),
    );
    setPendingDeleteHabit(null);
  };

  const handleCancelDelete = () => {
    setPendingDeleteHabit(null);
  };

  const handleToggleCompletion = (habitId: string) => {
    const allHabits = getHabits();
    const habitIndex = allHabits.findIndex((h) => h.id === habitId);
    if (habitIndex >= 0) {
      const today = new Date().toISOString().split("T")[0];
      const completions = allHabits[habitIndex].completions;
      const completionIndex = completions.indexOf(today);
      if (completionIndex >= 0) {
        completions.splice(completionIndex, 1);
      } else {
        completions.push(today);
      }
      saveHabits(allHabits);
      setHabits((prevHabits) => {
        const updated = [...prevHabits];
        const idx = updated.findIndex((h) => h.id === habitId);
        if (idx >= 0) {
          updated[idx] = { ...updated[idx], completions: [...completions] };
        }
        return updated;
      });
    }
  };

  const handleModalClose = () => {
    setEditingHabit(undefined);
    setIsModalOpen(false);
  };

  const handleLogout = () => {
    // clearSession();
    router.push("/login");
  };

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">My Habits</h1>
          <div className="flex gap-4">
            <button
              className="text-white cursor-pointer px-3 py-2 rounded-md bg-blue-500 flex items-center gap-1"
              onClick={() => {
                setEditingHabit(undefined);
                setIsModalOpen(true);
              }}
            >
              <span className="text-2xl">+</span> create habit
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-500 cursor-pointer text-white px-4 py-2 rounded-md"
            >
              Logout
            </button>
          </div>
        </div>
        {habits.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-7 text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
            No habits yet. Add some!
          </p>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleCompletion={handleToggleCompletion}
              />
            ))}
          </div>
        )}
        <HabitModal
          isOpen={isModalOpen}
          onClose={handleModalClose}
          onSave={handleSaveHabit}
          userId={session.userId}
          existingHabit={editingHabit}
        />
        <ConfirmationModal
          isOpen={Boolean(pendingDeleteHabit)}
          title="Delete Habit"
          description={
            pendingDeleteHabit
              ? `Are you sure you want to delete “${pendingDeleteHabit.name}”? This action cannot be undone and the habit will be removed from your list.`
              : "Are you sure you want to delete this habit?"
          }
          confirmLabel="Delete"
          cancelLabel="Cancel"
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      </div>
    </div>
  );
};

export default ProtectedRoute;
