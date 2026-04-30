"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getUsers, saveUsers, setSession } from "@/lib/storage";
import { Session, User } from "@/types/auth";

export default function SignupForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      setError("Email and password are required.");
      return;
    }

    const users = getUsers();
    const existingUser = users.find(
      (user) => user.email.toLowerCase() === trimmedEmail.toLowerCase(),
    );

    if (existingUser) {
      setError("Email already exists.");
      return;
    }

    const newUser: User = {
      id:
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      email: trimmedEmail,
      password: trimmedPassword,
      createdAt: new Date().toISOString(),
    };

    saveUsers([...users, newUser]);

    const session: Session = {
      userId: newUser.id,
      email: newUser.email,
    };

    setSession(session);
    router.push("/dashboard");
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <h1 className="text-2xl font-bold mb-4">Sign Up</h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email" className="block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            required
            data-testid="signup-email-input"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium">
            password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            required
            data-testid="signup-password-input"
          />
        </div>
        {error && <p className="text-red-500">{error}</p>}
        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-2 rounded-md"
          data-testid="signup-submit-button"
        >
          Sign Up
        </button>
      </form>
      <p className="mt-4">
        Already have an account?{" "}
        <a href="/login" className="text-blue-500">
          Login
        </a>
      </p>
    </div>
  );
}
