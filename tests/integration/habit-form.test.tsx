import { describe, it, expect, vi } from "vitest";
import {
  cleanup,
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom";
import HabitFormModal from "@/components/habits/HabitModal";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import { setSession, clearSession, getHabits, saveHabits } from "@/lib/storage";
import { Habit } from "@/types/habits";

// Mock Next.js router
const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe("habit form", () => {
  const mockUserId = "test-user-id";

  beforeEach(() => {
    localStorage.clear();
    setSession({ userId: mockUserId, email: "test@example.com" });
    saveHabits([]);
  });

  afterEach(() => {
    cleanup();
    clearSession();
  });

  it("shows a validation error when habit name is empty", async () => {
    const mockOnSave = vi.fn();
    const mockOnClose = vi.fn();

    render(
      <HabitFormModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        userId={mockUserId}
      />,
    );

    const submitButton = screen.getByTestId("habit-save-button");
    fireEvent.click(submitButton);

    const errorMessage = await screen.findByText(
      "Habit name is required",
      {},
      { timeout: 1000 },
    );
    expect(errorMessage).toBeInTheDocument();
  });

  it("creates a new habit and renders it in the list", async () => {
    render(<ProtectedRoute />);

    // Click create habit button
    const createButton = screen.getByText("create habit");
    fireEvent.click(createButton);

    // Fill out the form
    const nameInput = screen.getByTestId("habit-name-input");
    const descriptionInput = screen.getByTestId("habit-description-input");
    const saveButton = screen.getByTestId("habit-save-button");

    fireEvent.change(nameInput, { target: { value: "Test Habit" } });
    fireEvent.change(descriptionInput, { target: { value: "A test habit" } });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByText("test-habit")).toBeInTheDocument();
    });
  });

  it("edits an existing habit and preserves immutable fields", async () => {
    // Create a habit first
    const originalHabit: Habit = {
      id: "test-habit-id",
      userId: mockUserId,
      name: "Original Habit",
      description: "Original description",
      frequency: "daily",
      createdAt: "2024-01-01T00:00:00.000Z",
      completions: [],
    };
    saveHabits([originalHabit]);

    render(<ProtectedRoute />);

    // Click edit button
    const editButton = screen.getByText("Edit");
    fireEvent.click(editButton);

    // Modify the habit
    const nameInput = screen.getByTestId("habit-name-input");
    const descriptionInput = screen.getByTestId("habit-description-input");
    const saveButton = screen.getByTestId("habit-save-button");

    fireEvent.change(nameInput, { target: { value: "Updated Habit" } });
    fireEvent.change(descriptionInput, {
      target: { value: "Updated description" },
    });
    fireEvent.click(saveButton);

    await waitFor(() => {
      const habits = getHabits();
      const updatedHabit = habits.find((h) => h.id === "test-habit-id");
      expect(updatedHabit?.name).toBe("Updated Habit");
      expect(updatedHabit?.description).toBe("Updated description");
      expect(updatedHabit?.id).toBe("test-habit-id"); // Immutable field preserved
      expect(updatedHabit?.createdAt).toBe("2024-01-01T00:00:00.000Z"); // Immutable field preserved
    });
  });

  it("deletes a habit only after explicit confirmation", async () => {
    // Create a habit first
    const habit: Habit = {
      id: "test-habit-id",
      userId: mockUserId,
      name: "Habit to Delete",
      description: "This will be deleted",
      frequency: "daily",
      createdAt: "2024-01-01T00:00:00.000Z",
      completions: [],
    };
    saveHabits([habit]);

    render(<ProtectedRoute />);

    // Click delete button
    const deleteButton = screen.getByText("Delete");
    fireEvent.click(deleteButton);

    // Confirmation modal should appear
    expect(screen.getByTestId("confirmation-modal")).toBeInTheDocument();
    expect(
      screen.getByText(/Are you sure you want to delete .*Habit to Delete/),
    ).toBeInTheDocument();

    // Click cancel - habit should still exist
    const cancelButton = screen.getByText("Cancel");
    fireEvent.click(cancelButton);

    expect(getHabits()).toHaveLength(1);

    // Click delete again and confirm
    fireEvent.click(deleteButton);
    const confirmButton = screen.getByTestId("confirm-delete-button");
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(getHabits()).toHaveLength(0);
    });
  });

  it("toggles completion and updates the streak display", async () => {
    // Create a habit first
    const habit: Habit = {
      id: "test-habit-id",
      userId: mockUserId,
      name: "Habit to Complete",
      description: "This will be completed",
      frequency: "daily",
      createdAt: "2024-01-01T00:00:00.000Z",
      completions: [],
    };
    saveHabits([habit]);

    render(<ProtectedRoute />);

    // Click toggle completion button
    const toggleButton = screen.getByTestId("habit-complete-habit-to-complete");
    fireEvent.click(toggleButton);

    await waitFor(() => {
      const habits = getHabits();
      const updatedHabit = habits.find((h) => h.id === "test-habit-id");
      expect(updatedHabit?.completions).toContain(
        new Date().toISOString().split("T")[0],
      );
      expect(screen.getByText("Done")).toBeInTheDocument();
    });

    // Check streak display
    expect(screen.getByText("🔥 1 day")).toBeInTheDocument();
  });
});
