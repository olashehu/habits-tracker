import { User, Session } from "@/src/types/auth";
import { Habit } from "@/src/types/habits";

// Email validation
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

// Password validation (minimum 6 characters)
export function isValidPassword(password: string): boolean {
  return password.trim().length >= 6;
}

// User validation
export function validateUser(user: Partial<User>): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!user.email || !isValidEmail(user.email)) {
    errors.push("Valid email is required");
  }

  if (!user.password || !isValidPassword(user.password)) {
    errors.push("Password must be at least 6 characters long");
  }

  if (!user.id || typeof user.id !== "string" || user.id.trim().length === 0) {
    errors.push("User ID is required");
  }

  if (!user.createdAt || isNaN(Date.parse(user.createdAt))) {
    errors.push("Valid creation date is required");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Session validation
export function validateSession(session: Partial<Session>): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (
    !session.userId ||
    typeof session.userId !== "string" ||
    session.userId.trim().length === 0
  ) {
    errors.push("User ID is required");
  }

  if (!session.email || !isValidEmail(session.email)) {
    errors.push("Valid email is required");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Habit validation
export function validateHabit(habit: Partial<Habit>): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (
    !habit.id ||
    typeof habit.id !== "string" ||
    habit.id.trim().length === 0
  ) {
    errors.push("Habit ID is required");
  }

  if (
    !habit.userId ||
    typeof habit.userId !== "string" ||
    habit.userId.trim().length === 0
  ) {
    errors.push("User ID is required");
  }

  if (
    !habit.name ||
    typeof habit.name !== "string" ||
    habit.name.trim().length === 0
  ) {
    errors.push("Habit name is required");
  }

  if (habit.name && habit.name.trim().length > 100) {
    errors.push("Habit name must be 100 characters or less");
  }

  if (habit.description && typeof habit.description !== "string") {
    errors.push("Description must be a string");
  }

  if (habit.description && habit.description.length > 500) {
    errors.push("Description must be 500 characters or less");
  }

  if (!habit.frequency || habit.frequency !== "daily") {
    errors.push("Frequency must be daily");
  }

  if (!habit.createdAt || isNaN(Date.parse(habit.createdAt))) {
    errors.push("Valid creation date is required");
  }

  if (habit.completions && !Array.isArray(habit.completions)) {
    errors.push("Completions must be an array");
  }

  if (habit.completions) {
    const invalidDates = habit.completions.filter((date: string) =>
      isNaN(Date.parse(date)),
    );
    if (invalidDates.length > 0) {
      errors.push("All completion dates must be valid ISO date strings");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Form validation helpers
export function validateSignupForm(
  email: string,
  password: string,
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!email.trim()) {
    errors.push("Email is required");
  } else if (!isValidEmail(email)) {
    errors.push("Please enter a valid email address");
  }

  if (!password.trim()) {
    errors.push("Password is required");
  } else if (!isValidPassword(password)) {
    errors.push("Password must be at least 6 characters long");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function validateLoginForm(
  email: string,
  password: string,
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!email.trim()) {
    errors.push("Email is required");
  } else if (!isValidEmail(email)) {
    errors.push("Please enter a valid email address");
  }

  if (!password.trim()) {
    errors.push("Password is required");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Sanitization helpers
export function sanitizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function sanitizeString(input: string): string {
  return input.trim();
}

export function validateHabitName(name: string): {
  valid: boolean;
  value: string;
  error: string | null;
} {
  const trimmed = name.trim();

  if (!trimmed) {
    return {
      valid: false,
      value: "",
      error: "Habit name is required",
    };
  }

  if (trimmed.length > 60) {
    return {
      valid: false,
      value: "",
      error: "Habit name must be 60 characters or fewer",
    };
  }

  return {
    valid: true,
    value: trimmed,
    error: null,
  };
}