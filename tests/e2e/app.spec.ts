import { test, expect } from "@playwright/test";

test.describe("Habit Tracker app", () => {
  test("shows the splash screen and redirects unauthenticated users to /login", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveURL("/login");
    await expect(page.locator("text=Login")).toBeVisible();
  });

  test("redirects authenticated users from / to /dashboard", async ({
    page,
  }) => {
    // First, sign up a user
    await page.goto("/signup");
    await page.fill('input[type="email"]', "test@example.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');

    // Should redirect to dashboard
    await expect(page).toHaveURL("/dashboard");

    // Now visit / and should redirect to /dashboard
    await page.goto("/");
    await expect(page).toHaveURL("/dashboard");
  });

  test("prevents unauthenticated access to /dashboard", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL("/login");
  });

  test("signs up a new user and lands on the dashboard", async ({ page }) => {
    await page.goto("/signup");
    await page.fill('input[type="email"]', "newuser@example.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL("/dashboard");
    await expect(page.locator("text=My Habits")).toBeVisible();
    await expect(page.locator("text=No habits yet. Add some!")).toBeVisible();
  });

  test("logs in an existing user and loads only that user's habits", async ({
    page,
  }) => {
    // First create a user and habit
    await page.goto("/signup");
    await page.fill('input[type="email"]', "user1@example.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');

    // Create a habit
    await page.click("text=create habit");
    await page.fill('input[data-testid="habit-name-input"]', "User1 Habit");
    await page.fill(
      'textarea[data-testid="habit-description-input"]',
      "User1's habit",
    );
    await page.click('button[data-testid="habit-save-button"]');

    await expect(page.locator("text=user1-habit")).toBeVisible();

    // Logout
    await page.click("text=Logout");

    // Create another user and habit
    await page.goto("/signup");
    await page.fill('input[type="email"]', "user2@example.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');

    // Create a different habit
    await page.click("text=create habit");
    await page.fill('input[data-testid="habit-name-input"]', "User2 Habit");
    await page.fill(
      'textarea[data-testid="habit-description-input"]',
      "User2's habit",
    );
    await page.click('button[data-testid="habit-save-button"]');

    await expect(page.locator("text=user2-habit")).toBeVisible();
    await expect(page.locator("text=user1-habit")).not.toBeVisible();

    // Logout and login as user1
    await page.click("text=Logout");
    await page.goto("/login");
    await page.fill('input[type="email"]', "user1@example.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');

    // Should only see user1's habit
    await expect(page.locator("text=user1-habit")).toBeVisible();
    await expect(page.locator("text=user2-habit")).not.toBeVisible();
  });

  test("creates a habit from the dashboard", async ({ page }) => {
    // Sign up
    await page.goto("/signup");
    await page.fill('input[type="email"]', "createhabit@example.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');

    // Create a habit
    await page.click("text=create habit");
    await page.fill('input[data-testid="habit-name-input"]', "Morning Run");
    await page.fill(
      'textarea[data-testid="habit-description-input"]',
      "Run every morning",
    );
    await page.click('button[data-testid="habit-save-button"]');

    // Verify habit appears
    await expect(page.locator("text=morning-run")).toBeVisible();
    await expect(page.locator("text=Run every morning")).toBeVisible();
  });

  test("completes a habit for today and updates the streak", async ({
    page,
  }) => {
    // Sign up and create habit
    await page.goto("/signup");
    await page.fill('input[type="email"]', "completehabit@example.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');

    await page.click("text=create habit");
    await page.fill('input[data-testid="habit-name-input"]', "Daily Exercise");
    await page.fill(
      'textarea[data-testid="habit-description-input"]',
      "Exercise daily",
    );
    await page.click('button[data-testid="habit-save-button"]');

    // Complete the habit
    await page.click('button[data-testid="habit-complete-daily-exercise"]');

    // Verify completion
    await expect(page.locator("text=Done")).toBeVisible();
    await expect(page.locator("text=🔥 1 day")).toBeVisible();
  });

  test("persists session and habits after page reload", async ({ page }) => {
    // Sign up and create habit
    await page.goto("/signup");
    await page.fill('input[type="email"]', "persist@example.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');

    await page.click("text=create habit");
    await page.fill(
      'input[data-testid="habit-name-input"]',
      "Persistent Habit",
    );
    await page.fill(
      'textarea[data-testid="habit-description-input"]',
      "This persists",
    );
    await page.click('button[data-testid="habit-save-button"]');

    await page.click('button[data-testid="habit-complete-persistent-habit"]');

    // Reload page
    await page.reload();

    // Verify everything persists
    await expect(page).toHaveURL("/dashboard");
    await expect(page.locator("text=persistent-habit")).toBeVisible();
    await expect(page.locator("text=Done")).toBeVisible();
    await expect(page.locator("text=🔥 1 day")).toBeVisible();
  });

  test("logs out and redirects to /login", async ({ page }) => {
    // Sign up
    await page.goto("/signup");
    await page.fill('input[type="email"]', "logout@example.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');

    // Logout
    await page.click("text=Logout");

    // Should redirect to login
    await expect(page).toHaveURL("/login");
    await expect(page.locator("text=Login")).toBeVisible();
  });

  test("loads the cached app shell when offline after the app has been loaded once", async ({
    page,
    context,
  }) => {
    // First load the app online
    await page.goto("/signup");
    await page.fill('input[type="email"]', "offline@example.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');

    // Create a habit to ensure app is loaded
    await page.click("text=create habit");
    await page.fill('input[data-testid="habit-name-input"]', "Offline Habit");
    await page.click('button[data-testid="habit-save-button"]');

    // Set offline
    await context.setOffline(true);

    // Reload page
    await page.reload();

    // App should still load from cache
    await expect(page.locator("text=My Habits")).toBeVisible();
    await expect(page.locator("text=offline-habit")).toBeVisible();
  });
});
