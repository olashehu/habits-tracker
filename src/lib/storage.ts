// Types for the storage layer
export interface User {
  id: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface Session {
  userId: string;
  email: string;
};

export interface Habit {
  id: string;
  userId: string;
  name: string;
  description: string;
  frequency: "daily";
  createdAt: string;
  completions: string[];
}


// Keys for localStorage
const USERS_KEY = "habit-tracker-users";
const SESSION_KEY = "habit-tracker-session";
const HABITS_KEY = "habit-tracker-habits";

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
  const data = localStorage.getItem(USERS_KEY);
  return safeParseJSON(data, []);
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Session functions
export function getSession(): Session | null {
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
  const data = localStorage.getItem(HABITS_KEY);
  return safeParseJSON(data, []);
}

export function saveHabits(habits: Habit[]): void {
  localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
}
