const { expect } = require('@playwright/test');

/**
 * Page Object Model for Todo Application
 * Provides reusable interactions and stable selectors for UI tests
 */
class TodoPage {
  constructor(page) {
    this.page = page;
  }

  // Selectors (accessibility-first, stable)
  get todoInput() {
    return this.page.getByPlaceholder(/what needs to be done/i);
  }

  get addButton() {
    return this.page.getByRole('button', { name: /add/i });
  }

  getTodoByTitle(title) {
    return this.page.getByRole('listitem').filter({ hasText: title });
  }

  getEditButton(title) {
    const todo = this.getTodoByTitle(title);
    return todo.getByRole('button', { name: /edit/i });
  }

  getDeleteButton(title) {
    const todo = this.getTodoByTitle(title);
    return todo.getByRole('button', { name: /delete/i });
  }

  getCheckbox(title) {
    const todo = this.getTodoByTitle(title);
    return todo.getByRole('checkbox');
  }

  get emptyStateMessage() {
    return this.page.getByText(/no todos yet/i);
  }

  get errorMessage() {
    return this.page.getByText(/error loading todos/i);
  }

  // Actions (reusable interactions)
  async goto() {
    await this.page.goto('http://localhost:3000');
    // Wait for app to be ready (heading should be visible)
    await this.page.getByRole('heading', { name: /todo app/i }).waitFor();
  }

  async addTodo(title) {
    await this.todoInput.fill(title);
    await this.addButton.click();
    // Wait for todo to appear in the list
    await this.getTodoByTitle(title).waitFor({ state: 'visible' });
  }

  async toggleTodo(title) {
    const checkbox = this.getCheckbox(title);
    await checkbox.click();
    // Wait briefly for toggle to complete
    await this.page.waitForTimeout(100);
  }

  async deleteTodo(title) {
    const deleteButton = this.getDeleteButton(title);
    await deleteButton.click();
    // Wait for todo to be removed from DOM
    await this.getTodoByTitle(title).waitFor({ state: 'detached' });
  }

async editTodo(oldTitle, newTitle) {
  const editButton = this.getEditButton(oldTitle);
  await editButton.click();
  
  // Wait for save button to appear (indicates edit mode is active)
  const saveButton = this.page.getByRole('button', { name: /save/i });
  await saveButton.waitFor({ state: 'visible' });
  
  // Find the textbox that's NOT the "add todo" placeholder input
  // The edit input won't have the placeholder text
  const editInput = this.page.getByRole('textbox').and(this.page.locator('input:not([placeholder])'));
  
  // Clear and type new title
  await editInput.clear();
  await editInput.fill(newTitle);
  
  // Click save button
  await saveButton.click();
  
  // Wait for edit mode to close (save button should disappear)
  await saveButton.waitFor({ state: 'hidden' });
  
  // Verify new title appears
  await this.getTodoByTitle(newTitle).waitFor({ state: 'visible' });
}

  // Assertions (verification helpers)
  async expectTodoVisible(title) {
    await expect(this.getTodoByTitle(title)).toBeVisible();
  }

  async expectTodoNotVisible(title) {
    await expect(this.getTodoByTitle(title)).not.toBeVisible();
  }

  async expectTodoCompleted(title) {
    const checkbox = this.getCheckbox(title);
    await expect(checkbox).toBeChecked();
  }

  async expectTodoNotCompleted(title) {
    const checkbox = this.getCheckbox(title);
    await expect(checkbox).not.toBeChecked();
  }

  async expectTodoCount(count) {
    const todos = this.page.getByRole('listitem');
    await expect(todos).toHaveCount(count);
  }

  async expectEmptyState() {
    await expect(this.emptyStateMessage).toBeVisible();
  }

  async expectStats(itemsLeft, completed) {
    await expect(this.page.getByText(`${itemsLeft} items left`)).toBeVisible();
    await expect(this.page.getByText(`${completed} completed`)).toBeVisible();
  }

  async expectErrorMessage() {
    await expect(this.errorMessage).toBeVisible();
  }
}

module.exports = { TodoPage };
