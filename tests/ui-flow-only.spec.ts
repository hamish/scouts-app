import { test, expect } from '@playwright/test';

test.describe('UI Flow Verification', () => {
  test.beforeEach(async ({ page }) => {
    // Clear local storage before each test
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should complete basic UI navigation flow', async ({ page }) => {
    await page.goto('/');

    // Step 1: Username entry
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).toBeVisible({ timeout: 10000 });
    await page.fill('input[placeholder="Enter your name"]', 'Test User');
    await page.click('button:has-text("Continue")');

    // Step 2: Team selection
    await expect(page.locator('text=Get Started')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button:has-text("Create New Team")')).toBeVisible();
    await expect(page.locator('button:has-text("Join Existing Team")')).toBeVisible();

    // Step 3: Create team form
    await page.click('button:has-text("Create New Team")');
    await expect(page.locator('h2:has-text("Create Team")')).toBeVisible();
    await expect(page.locator('input[placeholder="Enter team name"]')).toBeVisible();
    await expect(page.locator('button:has-text("Create Team")')).toBeVisible();

    // Fill team name (but don't submit to avoid auth complexity)
    await page.fill('input[placeholder="Enter team name"]', 'Test Team');
    await expect(page.locator('button:has-text("Create Team"):not([disabled])')).toBeVisible();
  });

  test('should show join team form', async ({ page }) => {
    await page.goto('/');

    // Navigate to join team
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).toBeVisible({ timeout: 10000 });
    await page.fill('input[placeholder="Enter your name"]', 'Test User');
    await page.click('button:has-text("Continue")');
    
    await expect(page.locator('text=Get Started')).toBeVisible();
    await page.click('button:has-text("Join Existing Team")');

    // Verify join team form
    await expect(page.locator('h2:has-text("Join Team")')).toBeVisible();
    await expect(page.locator('input[placeholder="Paste invitation code here"]')).toBeVisible();
    await expect(page.locator('button:has-text("Join Team")')).toBeVisible();
  });

  test('should handle back navigation in forms', async ({ page }) => {
    await page.goto('/');

    // Navigate to create team
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).toBeVisible({ timeout: 10000 });
    await page.fill('input[placeholder="Enter your name"]', 'Test User');
    await page.click('button:has-text("Continue")');
    await page.click('button:has-text("Create New Team")');
    
    await expect(page.locator('h2:has-text("Create Team")')).toBeVisible();

    // Go back
    await page.click('button:has-text("← Back")');
    await expect(page.locator('text=Get Started')).toBeVisible();
  });
});