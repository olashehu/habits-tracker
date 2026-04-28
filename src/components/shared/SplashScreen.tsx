"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/src/lib/storage";

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const session = getSession();
    const delay = Math.random() * 1200 + 800; // 800-2000ms
    const timer = setTimeout(() => {
      if (session) {
        router.push("/dashboard");
      } else {
        router.push("/login");
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div
      data-testid="splash-screen"
      className="flex items-center justify-center min-h-screen bg-blue-500 text-white"
    >
      <h1 className="text-4xl font-bold">Habit Tracker</h1>
    </div>
  );
}
