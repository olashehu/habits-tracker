export function calculateCurrentStreak(
  completions: string[],
  today?: string,
): number {
  // Handle empty input
  if (!completions || completions.length === 0) return 0;

  // Resolve today
  const currentDate = today || new Date().toISOString().split("T")[0];

  // Remove duplicates
  const uniqueDates = Array.from(new Set(completions));

  // Sort dates descending (latest first)
  const sortedDates = uniqueDates.sort((a, b) => b.localeCompare(a));

  // If today is not completed → streak = 0
  if (!sortedDates.includes(currentDate)) return 0;

  let streak = 0;
  const cursor = new Date(currentDate);

  while (true) {
    const dateStr = cursor.toISOString().split("T")[0];

    if (sortedDates.includes(dateStr)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}
