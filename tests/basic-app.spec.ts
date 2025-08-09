import { test, expect } from '@playwright/test';

test.describe('Basic App Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Clear local storage before each test
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should load the application without errors', async ({ page }) => {
    await page.goto('/');
    
    // Wait for the page to load and not show any error messages
    await expect(page.locator('body')).toBeVisible();
    
    // Should show the first-use setup
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).toBeVisible({ timeout: 10000 });
  });

  test('should show username input', async ({ page }) => {
    await page.goto('/');
    
    // Should show username request components
    await expect(page.locator('input[placeholder="Enter your name"]')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('button:has-text("Continue")')).toBeVisible();
  });

  test('should show team creation options after username', async ({ page }) => {
    await page.goto('/');

    // Fill username
    const usernameInput = page.locator('input[placeholder="Enter your name"]');
    await usernameInput.waitFor({ state: 'visible', timeout: 10000 });
    await usernameInput.fill('Test User');
    
    const continueButton = page.locator('button:has-text("Continue")');
    await continueButton.click();

    // Should show team options
    await expect(page.locator('text=Get Started')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button:has-text("Create New Team")')).toBeVisible();
    await expect(page.locator('button:has-text("Join Existing Team")')).toBeVisible();
  });
});