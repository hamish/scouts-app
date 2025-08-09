import { test, expect } from '@playwright/test';

test.describe('Todo Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Set up authenticated user
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Complete authentication flow
    await page.fill('input[placeholder="Enter your name"]', 'Todo Tester');
    await page.click('button:has-text("Continue")');
    await page.click('button:has-text("Create New Team")');
    await page.fill('input[placeholder="Enter team name"]', 'Todo Test Team');
    await page.click('button:has-text("Create Team")');

    // Wait for main app
    await expect(page.locator('text=Collaborative Todos')).toBeVisible({ timeout: 10000 });
  });

  test('should create and display todos', async ({ page }) => {
    const todoInput = page.locator('input[placeholder="What needs to be done?"]');
    const addButton = page.locator('button:has-text("Add Todo")');

    // Add first todo
    await todoInput.fill('Test todo 1');
    await addButton.click();

    // Should show the todo
    await expect(page.locator('text=Test todo 1')).toBeVisible();

    // Add second todo
    await todoInput.fill('Test todo 2');
    await addButton.click();

    // Should show both todos
    await expect(page.locator('text=Test todo 1')).toBeVisible();
    await expect(page.locator('text=Test todo 2')).toBeVisible();

    // Should show todo count
    await expect(page.locator('text=2 todos total')).toBeVisible();
  });

  test('should toggle todo completion', async ({ page }) => {
    // Add a todo
    await page.fill('input[placeholder="What needs to be done?"]', 'Completable todo');
    await page.click('button:has-text("Add Todo")');

    // Find and click the checkbox
    const todoItem = page.locator('li:has-text("Completable todo")');
    const checkbox = todoItem.locator('input[type="checkbox"]');
    
    await expect(checkbox).not.toBeChecked();
    await checkbox.click();
    await expect(checkbox).toBeChecked();

    // Todo text should be crossed out
    const todoText = todoItem.locator('span:has-text("Completable todo")');
    await expect(todoText).toHaveClass(/line-through/);

    // Uncheck it
    await checkbox.click();
    await expect(checkbox).not.toBeChecked();
    await expect(todoText).not.toHaveClass(/line-through/);
  });

  test('should delete todos', async ({ page }) => {
    // Add a todo
    await page.fill('input[placeholder="What needs to be done?"]', 'Deletable todo');
    await page.click('button:has-text("Add Todo")');

    // Should be visible
    await expect(page.locator('text=Deletable todo')).toBeVisible();

    // Delete it
    const todoItem = page.locator('li:has-text("Deletable todo")');
    const deleteButton = todoItem.locator('button:has-text("Delete")');
    await deleteButton.click();

    // Should be gone
    await expect(page.locator('text=Deletable todo')).not.toBeVisible();
    await expect(page.locator('text=No todos yet. Add one above to get started!')).toBeVisible();
  });

  test('should edit todos inline', async ({ page }) => {
    // Add a todo
    await page.fill('input[placeholder="What needs to be done?"]', 'Editable todo');
    await page.click('button:has-text("Add Todo")');

    const todoItem = page.locator('li:has-text("Editable todo")');
    
    // Click edit button
    await todoItem.locator('button:has-text("Edit")').click();

    // Should show input field
    const editInput = todoItem.locator('input[type="text"]');
    await expect(editInput).toBeVisible();
    await expect(editInput).toHaveValue('Editable todo');

    // Edit the text
    await editInput.fill('Edited todo text');
    await editInput.press('Enter');

    // Should show updated text
    await expect(page.locator('text=Edited todo text')).toBeVisible();
    await expect(page.locator('text=Editable todo')).not.toBeVisible();
  });

  test('should filter todos by status', async ({ page }) => {
    // Add multiple todos
    await page.fill('input[placeholder="What needs to be done?"]', 'Active todo');
    await page.click('button:has-text("Add Todo")');
    
    await page.fill('input[placeholder="What needs to be done?"]', 'Completed todo');
    await page.click('button:has-text("Add Todo")');

    // Complete second todo
    const completedTodo = page.locator('li:has-text("Completed todo")');
    await completedTodo.locator('input[type="checkbox"]').click();

    // Test Active filter
    await page.click('button:has-text("Active")');
    await expect(page.locator('text=Active todo')).toBeVisible();
    await expect(page.locator('text=Completed todo')).not.toBeVisible();

    // Test Completed filter
    await page.click('button:has-text("Completed")');
    await expect(page.locator('text=Active todo')).not.toBeVisible();
    await expect(page.locator('text=Completed todo')).toBeVisible();

    // Test All filter
    await page.click('button:has-text("All")');
    await expect(page.locator('text=Active todo')).toBeVisible();
    await expect(page.locator('text=Completed todo')).toBeVisible();
  });

  test('should handle bulk operations', async ({ page }) => {
    // Add multiple todos
    await page.fill('input[placeholder="What needs to be done?"]', 'Todo 1');
    await page.click('button:has-text("Add Todo")');
    
    await page.fill('input[placeholder="What needs to be done?"]', 'Todo 2');
    await page.click('button:has-text("Add Todo")');

    // Complete All
    await page.click('button:has-text("Complete All")');
    
    const todo1Checkbox = page.locator('li:has-text("Todo 1")').locator('input[type="checkbox"]');
    const todo2Checkbox = page.locator('li:has-text("Todo 2")').locator('input[type="checkbox"]');
    
    await expect(todo1Checkbox).toBeChecked();
    await expect(todo2Checkbox).toBeChecked();

    // Clear All
    await page.click('button:has-text("Clear All")');
    await expect(todo1Checkbox).not.toBeChecked();
    await expect(todo2Checkbox).not.toBeChecked();
  });
});