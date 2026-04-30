import { describe, it, expect } from "vitest";
import { calculateCurrentStreak } from "@/lib/streak";

/* MENTOR_TRACE_STAGE3_HABIT_A91 */

describe("calculateCurrentStreak", () => {
  it("returns 0 when completions is empty", () => {
    const result = calculateCurrentStreak([]);
    expect(result).toBe(0);
  });

  it("returns 0 when today is not completed", () => {
    const today = "2024-01-01";
    const completions = ["2024-01-02"];
    const result = calculateCurrentStreak(completions, today);
    expect(result).toBe(0);
  });

  it("returns the correct streak for consecutive completed days", () => {
    const today = "2024-01-03";
    const completions = ["2024-01-01", "2024-01-02", "2024-01-03"];
    const result = calculateCurrentStreak(completions, today);
    expect(result).toBe(3);
  });

  it("ignores duplicate completion dates", () => {
    const today = "2024-01-03";
    const completions = [
      "2024-01-01",
      "2024-01-02",
      "2024-01-02",
      "2024-01-03",
    ];
    const result = calculateCurrentStreak(completions, today);
    expect(result).toBe(3);
  });

  it("breaks the streak when a calendar day is missing", () => {
    const today = "2024-01-04";
    const completions = ["2024-01-01", "2024-01-02", "2024-01-04"];
    const result = calculateCurrentStreak(completions, today);
    expect(result).toBe(1);
  });
});
