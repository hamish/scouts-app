import { test, expect } from '@playwright/test';

test.describe('Team Creation Error Reproduction', () => {
  test.beforeEach(async ({ page }) => {
    // Clear local storage and enable console logging
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Listen for console errors
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.log('BROWSER ERROR:', msg.text());
      }
    });

    // Listen for page errors
    page.on('pageerror', error => {
      console.log('PAGE ERROR:', error.message);
    });
  });

  test('should reproduce "Auth is not defined" error when creating team', async ({ page }) => {
    await page.goto('/');

    // Step 1: Enter username
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).toBeVisible({ timeout: 10000 });
    await page.fill('input[placeholder="Enter your name"]', 'Test User');
    await page.click('button:has-text("Continue")');

    // Step 2: Navigate to team creation
    await expect(page.locator('text=Get Started')).toBeVisible({ timeout: 5000 });
    await page.click('button:has-text("Create New Team")');

    // Step 3: Verify we're on create team screen
    await expect(page.locator('h2:has-text("Create Team")')).toBeVisible();
    
    // Step 4: Fill team name
    await page.fill('input[placeholder="Enter team name"]', 'Test Team');
    
    // Step 5: Verify button is enabled
    const createButton = page.locator('button:has-text("Create Team")');
    await expect(createButton).toBeEnabled();

    // Step 6: Click create team button - this should trigger the "Auth is not defined" error
    await createButton.click();

    // Step 7: Wait to see if an error occurs or if we get stuck
    // If the error happens, the page might show an error message or stay on same screen
    await page.waitForTimeout(3000);

    // Check if we're still on the create team screen (indicating an error)
    const stillOnCreateTeam = await page.locator('h2:has-text("Create Team")').isVisible();
    const reachedMainApp = await page.locator('text=Collaborative Todos').isVisible();

    console.log('Still on create team screen:', stillOnCreateTeam);
    console.log('Reached main app:', reachedMainApp);

    // The test passes if we can identify the error condition
    if (stillOnCreateTeam && !reachedMainApp) {
      console.log('✅ Successfully reproduced the issue - stuck on create team screen');
    }
  });

  test('should capture console errors during team creation', async ({ page }) => {
    const errors = [];
    
    // Capture all console errors
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    page.on('pageerror', error => {
      errors.push(error.message);
    });

    await page.goto('/');

    // Go through the flow
    await page.fill('input[placeholder="Enter your name"]', 'Test User');
    await page.click('button:has-text("Continue")');
    await page.click('button:has-text("Create New Team")');
    await page.fill('input[placeholder="Enter team name"]', 'Test Team');
    
    // Try to create team
    await page.click('button:has-text("Create Team")');
    
    // Wait for errors to appear
    await page.waitForTimeout(2000);

    console.log('Captured errors:', errors);
    
    // Check if we got the expected "Auth is not defined" error
    const hasAuthError = errors.some(error => error.includes('Auth is not defined'));
    
    if (hasAuthError) {
      console.log('✅ Successfully reproduced "Auth is not defined" error');
    } else {
      console.log('❌ Did not reproduce the expected error. Errors found:', errors);
    }
  });
});