import { describe, it, expect } from "vitest";
import { toggleHabitCompletion } from "@/lib/habits";
import { Habit } from "@/types/habits";

describe("toggleHabitCompletion", () => {
  const mockHabit: Habit = {
    id: "1",
    userId: "user1",
    name: "Test Habit",
    description: "A test habit",
    frequency: "daily",
    createdAt: "2024-01-01T00:00:00.000Z",
    completions: [],
  };

  it("adds a completion date when the date is not present", () => {
    const result = toggleHabitCompletion(mockHabit, "2024-01-01");
    expect(result.completions).toContain("2024-01-01");
    expect(result.completions).toHaveLength(1);
  });

  it("removes a completion date when the date already exists", () => {
    const habitWithCompletion = {
      ...mockHabit,
      completions: ["2024-01-01"],
    };
    const result = toggleHabitCompletion(habitWithCompletion, "2024-01-01");
    expect(result.completions).not.toContain("2024-01-01");
    expect(result.completions).toHaveLength(0);
  });

  it("does not mutate the original habit object", () => {
    const originalCompletions = [...mockHabit.completions];
    toggleHabitCompletion(mockHabit, "2024-01-01");
    expect(mockHabit.completions).toEqual(originalCompletions);
  });

  it("does not return duplicate completion dates", () => {
    const habitWithCompletion = {
      ...mockHabit,
      completions: ["2024-01-01"],
    };
    const result = toggleHabitCompletion(habitWithCompletion, "2024-01-01");
    const uniqueDates = new Set(result.completions);
    expect(result.completions.length).toBe(uniqueDates.size);
  });
});
