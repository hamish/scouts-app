import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear local storage before each test
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should show first-use setup on initial visit', async ({ page }) => {
    await page.goto('/');
    
    // Should show username request
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).toBeVisible();
    await expect(page.locator('input[placeholder="Enter your name"]')).toBeVisible();
    await expect(page.locator('button:has-text("Continue")')).toBeVisible();
  });

  test('should complete user registration and team creation flow', async ({ page }) => {
    await page.goto('/');

    // Step 1: Enter username
    await page.fill('input[placeholder="Enter your name"]', 'Test User');
    await page.click('button:has-text("Continue")');

    // Step 2: Should show team creation options
    await expect(page.locator('text=Get Started')).toBeVisible();
    await expect(page.locator('button:has-text("Create New Team")')).toBeVisible();
    await expect(page.locator('button:has-text("Join Existing Team")')).toBeVisible();

    // Step 3: Create new team
    await page.click('button:has-text("Create New Team")');

    await expect(page.locator('h2:has-text("Create Team")')).toBeVisible();
    await page.fill('input[placeholder="Enter team name"]', 'Test Team');
    await page.click('button:has-text("Create Team")');

    // Should eventually show the main application
    await expect(page.locator('text=Collaborative Todos')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Team')).toBeVisible();
    await expect(page.locator('input[placeholder="What needs to be done?"]')).toBeVisible();
  });

  test('should show join team flow', async ({ page }) => {
    await page.goto('/');

    // Step 1: Enter username
    await page.fill('input[placeholder="Enter your name"]', 'Test User 2');
    await page.click('button:has-text("Continue")');

    // Step 2: Choose join team
    await page.click('button:has-text("Join Existing Team")');

    // Should show join team form
    await expect(page.locator('h2:has-text("Join Team")')).toBeVisible();
    await expect(page.locator('input[placeholder="Paste invitation code here"]')).toBeVisible();
    await expect(page.locator('button:has-text("Join Team")')).toBeVisible();

    // Should be able to go back
    await page.click('button:has-text("← Back")');
    await expect(page.locator('text=Get Started')).toBeVisible();
  });

  test('should persist authentication state across page reloads', async ({ page }) => {
    await page.goto('/');

    // Complete setup
    await page.fill('input[placeholder="Enter your name"]', 'Persistent User');
    await page.click('button:has-text("Continue")');
    await page.click('button:has-text("Create New Team")');
    await page.fill('input[placeholder="Enter team name"]', 'Persistent Team');
    await page.click('button:has-text("Create Team")');

    // Wait for main app to load
    await expect(page.locator('text=Collaborative Todos')).toBeVisible({ timeout: 10000 });

    // Reload page
    await page.reload();

    // Should still show main app (not setup flow)
    await expect(page.locator('text=Collaborative Todos')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=Team')).toBeVisible();
  });
});