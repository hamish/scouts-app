import { test, expect } from '@playwright/test';

test.describe('Continue Button Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear local storage before each test
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should progress from username to team selection when continue is clicked', async ({ page }) => {
    await page.goto('/');

    // Wait for the username screen to load
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).toBeVisible({ timeout: 10000 });
    
    // Verify initial state
    const usernameInput = page.locator('input[placeholder="Enter your name"]');
    const continueButton = page.locator('button:has-text("Continue")');
    
    await expect(usernameInput).toBeVisible();
    await expect(continueButton).toBeVisible();
    await expect(continueButton).toBeDisabled(); // Should be disabled initially
    
    // Fill in username
    await usernameInput.fill('Test User');
    
    // Button should now be enabled
    await expect(continueButton).toBeEnabled();
    
    // Click continue
    await continueButton.click();
    
    // Should navigate to team selection screen
    await expect(page.locator('text=Get Started')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=You can either create a new team or join an existing one')).toBeVisible();
    await expect(page.locator('button:has-text("Create New Team")')).toBeVisible();
    await expect(page.locator('button:has-text("Join Existing Team")')).toBeVisible();
    
    // Should no longer see the username form
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).not.toBeVisible();
    await expect(usernameInput).not.toBeVisible();
  });

  test('continue button should be disabled with empty username', async ({ page }) => {
    await page.goto('/');
    
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).toBeVisible({ timeout: 10000 });
    
    const continueButton = page.locator('button:has-text("Continue")');
    await expect(continueButton).toBeDisabled();
    
    // Even after clicking, it should stay disabled and not navigate
    await continueButton.click({ force: true });
    
    // Should still be on username screen
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).toBeVisible();
    await expect(page.locator('text=Get Started')).not.toBeVisible();
  });

  test('continue button should enable when username is entered', async ({ page }) => {
    await page.goto('/');
    
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).toBeVisible({ timeout: 10000 });
    
    const usernameInput = page.locator('input[placeholder="Enter your name"]');
    const continueButton = page.locator('button:has-text("Continue")');
    
    // Initially disabled
    await expect(continueButton).toBeDisabled();
    
    // Type username
    await usernameInput.fill('John');
    
    // Should now be enabled
    await expect(continueButton).toBeEnabled();
    
    // Clear username
    await usernameInput.fill('');
    
    // Should be disabled again
    await expect(continueButton).toBeDisabled();
  });

  test('should handle form submission via Enter key', async ({ page }) => {
    await page.goto('/');
    
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).toBeVisible({ timeout: 10000 });
    
    const usernameInput = page.locator('input[placeholder="Enter your name"]');
    
    // Fill username and press Enter
    await usernameInput.fill('Test User');
    await usernameInput.press('Enter');
    
    // Should navigate to team selection
    await expect(page.locator('text=Get Started')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button:has-text("Create New Team")')).toBeVisible();
  });
});