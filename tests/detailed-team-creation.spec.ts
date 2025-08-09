import { test, expect } from '@playwright/test';

test.describe('Detailed Team Creation Debug', () => {
  test('should analyze what happens during team creation', async ({ page }) => {
    const errors = [];
    const networkFailures = [];
    
    // Capture all console messages
    page.on('console', msg => {
      console.log(`BROWSER ${msg.type()}: ${msg.text()}`);
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    // Capture page errors
    page.on('pageerror', error => {
      console.log('PAGE ERROR:', error.message);
      errors.push(error.message);
    });

    // Capture network failures
    page.on('response', response => {
      if (response.status() >= 400) {
        networkFailures.push(`${response.status()} ${response.url()}`);
      }
    });

    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Go through the flow step by step
    console.log('Step 1: Waiting for welcome screen...');
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).toBeVisible({ timeout: 10000 });
    
    console.log('Step 2: Entering username...');
    await page.fill('input[placeholder="Enter your name"]', 'Debug User');
    await page.click('button:has-text("Continue")');

    console.log('Step 3: Navigating to create team...');
    await expect(page.locator('text=Get Started')).toBeVisible();
    await page.click('button:has-text("Create New Team")');

    console.log('Step 4: On create team screen...');
    await expect(page.locator('h2:has-text("Create Team")')).toBeVisible();
    
    console.log('Step 5: Filling team name...');
    await page.fill('input[placeholder="Enter team name"]', 'Debug Team');
    
    console.log('Step 6: Checking if button is enabled...');
    const createButton = page.locator('button:has-text("Create Team")');
    await expect(createButton).toBeEnabled();

    console.log('Step 7: Clicking create team button...');
    await createButton.click();

    console.log('Step 8: Waiting to see what happens...');
    await page.waitForTimeout(5000);

    // Check for error messages on the page
    const errorMessages = await page.$$eval('.text-red-600, .error, [class*="error"]', 
      elements => elements.map(el => el.textContent).filter(text => text?.trim())
    );

    // Check if button shows "Creating..." state
    const buttonText = await createButton.textContent();
    console.log('Button text after click:', buttonText);

    // Check current page state
    const isOnCreateTeam = await page.locator('h2:has-text("Create Team")').isVisible();
    const isOnMainApp = await page.locator('text=Collaborative Todos').isVisible();
    const isLoading = buttonText?.includes('Creating...');

    console.log('\n=== RESULTS ===');
    console.log('Still on create team screen:', isOnCreateTeam);
    console.log('Reached main app:', isOnMainApp);
    console.log('Button is in loading state:', isLoading);
    console.log('Console errors:', errors);
    console.log('Network failures:', networkFailures);
    console.log('Page error messages:', errorMessages);

    // The test passes if we can analyze the state
    expect(isOnCreateTeam || isOnMainApp).toBeTruthy();
  });
});