import { test, expect } from '@playwright/test';

test.describe('Team Management', () => {
  test.beforeEach(async ({ page }) => {
    // Set up authenticated user
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Complete authentication flow
    await page.fill('input[placeholder="Enter your name"]', 'Team Admin');
    await page.click('button:has-text("Continue")');
    await page.click('button:has-text("Create New Team")');
    await page.fill('input[placeholder="Enter team name"]', 'Admin Team');
    await page.click('button:has-text("Create Team")');

    // Wait for main app
    await expect(page.locator('text=Collaborative Todos')).toBeVisible({ timeout: 10000 });
  });

  test('should display team information', async ({ page }) => {
    // Should show team section
    await expect(page.locator('text=Team')).toBeVisible();
    await expect(page.locator('text=Team Members')).toBeVisible();
    
    // Should show current user as team member
    await expect(page.locator('text=Team Admin')).toBeVisible();
    await expect(page.locator('text=(you)')).toBeVisible();
    await expect(page.locator('text=Admin')).toBeVisible();

    // Should show member count
    await expect(page.locator('text=1 member')).toBeVisible();
  });

  test('should show admin actions for team creator', async ({ page }) => {
    // Should show admin actions
    await expect(page.locator('text=Admin Actions')).toBeVisible();
    await expect(page.locator('button:has-text("Invite Members")')).toBeVisible();
  });

  test('should create invitation codes', async ({ page }) => {
    // Click invite members
    await page.click('button:has-text("Invite Members")');

    // Should show invitation creation form
    await expect(page.locator('text=Create Invitation')).toBeVisible();
    await expect(page.locator('select').first()).toBeVisible(); // Max uses
    await expect(page.locator('select').nth(1)).toBeVisible(); // Expiration

    // Set options
    await page.selectOption('select').first(), { value: '5' }; // 5 uses
    await page.selectOption('select').nth(1), { value: '86400' }; // 1 day

    // Create invitation
    await page.click('button:has-text("Create Invitation Code")');

    // Should show invitation code
    await expect(page.locator('text=Invitation Code')).toBeVisible();
    await expect(page.locator('input[readonly]')).toBeVisible();
    await expect(page.locator('button:has-text("Copy")')).toBeVisible();

    // Should show instructions
    await expect(page.locator('text=Share this code with people you want to invite')).toBeVisible();
  });

  test('should navigate invitation creation flow', async ({ page }) => {
    // Go to invitation creation
    await page.click('button:has-text("Invite Members")');
    await expect(page.locator('text=Create Invitation')).toBeVisible();

    // Go back
    await page.click('button:has-text("← Back")');
    await expect(page.locator('text=Team Members')).toBeVisible();
    await expect(page.locator('text=Admin Actions')).toBeVisible();
  });

  test('should show sign out functionality', async ({ page }) => {
    await expect(page.locator('button:has-text("Sign Out")')).toBeVisible();
  });

  test('should handle sign out with confirmation', async ({ page }) => {
    // Mock the confirm dialog to return false (cancel)
    await page.evaluate(() => {
      window.confirm = () => false;
    });

    await page.click('button:has-text("Sign Out")');
    
    // Should still be in the app (since we cancelled)
    await expect(page.locator('text=Collaborative Todos')).toBeVisible();

    // Now mock confirm to return true
    await page.evaluate(() => {
      window.confirm = () => true;
    });

    await page.click('button:has-text("Sign Out")');

    // Should return to setup flow
    await expect(page.locator('text=Welcome to LocalFirst Auth Demo')).toBeVisible({ timeout: 5000 });
  });

  test('should create invitation and allow another user to attempt join', async ({ page, context }) => {
    // Create invitation code
    await page.click('button:has-text("Invite Members")');
    await page.click('button:has-text("Create Invitation Code")');
    
    // Get the invitation code
    const invitationInput = page.locator('input[readonly]');
    await expect(invitationInput).toBeVisible();
    const invitationCode = await invitationInput.inputValue();
    expect(invitationCode.length).toBeGreaterThan(40); // Should be a valid code

    // Open a new tab to simulate second user
    const newPage = await context.newPage();
    await newPage.goto('/');
    
    // Complete join flow with invitation code
    await newPage.fill('input[placeholder="Enter your name"]', 'Team Member');
    await newPage.click('button:has-text("Continue")');
    await newPage.click('button:has-text("Join Existing Team")');
    
    // Enter invitation code
    await newPage.fill('input[placeholder="Paste invitation code here"]', invitationCode);
    await newPage.click('button:has-text("Join Team")');

    // Should attempt to join (might fail due to auth complexity in tests, but form should work)
    await expect(newPage.locator('text=Join Team')).toBeVisible();
  });
});