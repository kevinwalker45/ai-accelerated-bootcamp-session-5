/**
 * Playwright UI Tests for Todo Application - Critical Journeys
 * 
 * Test Count: 5/5 (at maximum limit)
 * 
 * Coverage:
 * 1. Create journey - User adds new todo
 * 2. Toggle journey - User marks todo complete/incomplete
 * 3. Delete journey - User removes todo
 * 4. Edit journey - User modifies todo title
 * 5. Empty state journey - User sees message when no todos exist
 * 
 * Deferred Scenarios (not implemented due to 5-test limit):
 * - Filter active/completed todos
 * - Clear all completed todos
 * - Persistence after page refresh
 * - Validation error for empty title (backend handles this)
 * - Stats calculation accuracy (covered in React Testing Library tests)
 */

const { test, expect } = require('@playwright/test');
const { TodoPage } = require('./pages/TodoPage');

test.describe('Todo Application - Critical User Journeys', () => {
  let todoPage;

test.beforeEach(async ({ page }) => {
  // CRITICAL: Clear all todos from backend before each test to ensure isolation
  // Each test must start with a clean slate
  try {
    const response = await page.request.get('http://localhost:3001/api/todos');
    if (response.ok()) {
      const todos = await response.json();
      
      // Delete each todo individually
      for (const todo of todos) {
        await page.request.delete(`http://localhost:3001/api/todos/${todo.id}`);
      }
    }
  } catch (error) {
    // If backend is not running, test will fail naturally with better error
    console.log('Warning: Could not clear todos from backend:', error.message);
  }
  
  todoPage = new TodoPage(page);
  await todoPage.goto();
});

  // Test 1: Create Journey
  test('should create a new todo and display it in the list', async () => {
    await todoPage.addTodo('Buy groceries');
    
    // Verify todo appears in list
    await todoPage.expectTodoVisible('Buy groceries');
    
    // Verify stats update
    await todoPage.expectStats(1, 0);
  });

  // Test 2: Toggle Journey
  test('should toggle todo completion status', async () => {
    // Setup: Create a todo first
    await todoPage.addTodo('Walk the dog');
    await todoPage.expectTodoNotCompleted('Walk the dog');
    
    // Action: Toggle to completed
    await todoPage.toggleTodo('Walk the dog');
    
    // Verify: Todo is marked as completed
    await todoPage.expectTodoCompleted('Walk the dog');
    await todoPage.expectStats(0, 1);
    
    // Action: Toggle back to incomplete
    await todoPage.toggleTodo('Walk the dog');
    
    // Verify: Todo is marked as incomplete again
    await todoPage.expectTodoNotCompleted('Walk the dog');
    await todoPage.expectStats(1, 0);
  });

  // Test 3: Delete Journey
  test('should delete a todo from the list', async () => {
    // Setup: Create two todos
    await todoPage.addTodo('Read book');
    await todoPage.addTodo('Write code');
    await todoPage.expectTodoCount(2);
    
    // Action: Delete first todo
    await todoPage.deleteTodo('Read book');
    
    // Verify: First todo removed, second remains
    await todoPage.expectTodoNotVisible('Read book');
    await todoPage.expectTodoVisible('Write code');
    await todoPage.expectTodoCount(1);
  });

  // Test 4: Edit Journey
  test('should edit todo title and save changes', async () => {
    // Setup: Create a todo
    await todoPage.addTodo('Original Title');
    await todoPage.expectTodoVisible('Original Title');
    
    // Action: Edit the todo
    await todoPage.editTodo('Original Title', 'Updated Title');
    
    // Verify: New title visible, old title gone
    await todoPage.expectTodoVisible('Updated Title');
    await todoPage.expectTodoNotVisible('Original Title');
  });

  // Test 5: Empty State Journey
  test('should display empty state message when no todos exist', async () => {
    // Since we start with no todos, empty state should be visible
    await todoPage.expectEmptyState();
    
    // Add a todo - empty state should disappear
    await todoPage.addTodo('First todo');
    await expect(todoPage.emptyStateMessage).not.toBeVisible();
    
    // Delete the todo - empty state should reappear
    await todoPage.deleteTodo('First todo');
    await todoPage.expectEmptyState();
  });
});