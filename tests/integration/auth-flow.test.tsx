import { describe, it, expect, vi } from "vitest";
import {
  cleanup,
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom";
import LoginForm from "@/components/auth/LoginForm";
import SignupForm from "@/components/auth/SignupForm";
import { clearSession, getSession } from "@/lib/storage";

// Mock Next.js router
const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe("auth flow", () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("submits the signup form and creates a session", async () => {
    render(<SignupForm />);

    const emailInput = screen.getByTestId("signup-email-input");
    const passwordInput = screen.getByTestId("signup-password-input");
    const submitButton = screen.getByTestId("signup-submit-button");

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      const session = getSession();
      expect(session).toBeTruthy();
      expect(session?.email).toBe("test@example.com");
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("shows an error for duplicate signup email", async () => {
    // First signup
    const firstRender = render(<SignupForm />);

    const emailInput = screen.getByTestId("signup-email-input");
    const passwordInput = screen.getByTestId("signup-password-input");
    const submitButton = screen.getByTestId("signup-submit-button");

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(getSession()).toBeTruthy();
    });

    firstRender.unmount();

    // Second signup with same email
    render(<SignupForm />);

    const emailInput2 = screen.getByTestId("signup-email-input");
    const passwordInput2 = screen.getByTestId("signup-password-input");
    const submitButton2 = screen.getByTestId("signup-submit-button");

    fireEvent.change(emailInput2, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput2, { target: { value: "password123" } });
    fireEvent.click(submitButton2);

    await waitFor(() => {
      expect(screen.getByText("Email already exists.")).toBeInTheDocument();
    });
  });

  it("submits the login form and stores the active session", async () => {
    // First create a user
    render(<SignupForm />);

    const emailInput = screen.getByTestId("signup-email-input");
    const passwordInput = screen.getByTestId("signup-password-input");
    const submitButton = screen.getByTestId("signup-submit-button");

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(getSession()).toBeTruthy();
    });

    clearSession();

    // Now login
    render(<LoginForm />);

    const loginEmailInput = screen.getByTestId("login-email-input");
    const loginPasswordInput = screen.getByTestId("login-password-input");
    const loginSubmitButton = screen.getByTestId("login-submit-button");

    fireEvent.change(loginEmailInput, {
      target: { value: "test@example.com" },
    });
    fireEvent.change(loginPasswordInput, { target: { value: "password123" } });
    fireEvent.click(loginSubmitButton);

    await waitFor(() => {
      const session = getSession();
      expect(session).toBeTruthy();
      expect(session?.email).toBe("test@example.com");
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("shows an error for invalid login credentials", async () => {
    render(<LoginForm />);

    const emailInput = screen.getByTestId("login-email-input");
    const passwordInput = screen.getByTestId("login-password-input");
    const submitButton = screen.getByTestId("login-submit-button");

    fireEvent.change(emailInput, {
      target: { value: "nonexistent@example.com" },
    });
    fireEvent.change(passwordInput, { target: { value: "wrongpassword" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText("Invalid email or password."),
      ).toBeInTheDocument();
    });
  });
});
