import { USERS_KEY, SESSION_KEY, HABITS_KEY } from "./constants";
import { Session, User } from "../types/auth";
import { Habit } from "../types/habits";

// Helper function to safely parse JSON
function safeParseJSON<T>(value: string | null, defaultValue: T): T {
  if (value === null) {
    return defaultValue;
  }
  try {
    return JSON.parse(value);
  } catch {
    return defaultValue;
  }
}

// Users functions
export function getUsers(): User[] {
  if (typeof window === "undefined") {
    return [];
  }
  const data = localStorage.getItem(USERS_KEY);
  return safeParseJSON(data, []);
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Session functions
export function getSession(): Session | null {
  if (typeof window === "undefined") {
    return null;
  }
  const data = localStorage.getItem(SESSION_KEY);
  return safeParseJSON(data, null);
}

export function setSession(session: Session): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

// Habits functions
export function getHabits(): Habit[] {
  if (typeof window === "undefined") {
    return [];
  }
  const data = localStorage.getItem(HABITS_KEY);
  return safeParseJSON(data, []);
}

export function saveHabits(habits: Habit[]): void {
  localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
}
