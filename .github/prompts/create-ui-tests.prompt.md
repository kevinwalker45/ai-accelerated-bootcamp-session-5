---
description: "Create UI tests for required critical user journeys"
agent: "test-engineer"
tools: ['codebase', 'search', 'read', 'edit', 'execute', 'todo']
---

# Create UI Tests for Critical Journeys

Create Playwright UI tests for critical user journeys using the **test-engineer** agent.

## Inputs

- **Journeys** (optional): ${input:journeys:Enter specific journeys to test (leave blank for default set: create, edit, toggle, delete, error handling)}

## Instructions

### 1. Determine Journeys to Test

**If no journeys specified**, use the default critical set:
1. **Create** - User creates a new item
2. **Edit** - User modifies an existing item
3. **Toggle** - User changes item state (e.g., complete/incomplete)
4. **Delete** - User removes an item
5. **Error Handling** - User sees appropriate error messages (e.g., validation errors)

**If journeys are specified**, use those instead.

### 2. HARD LIMIT: Maximum 5 Playwright Tests

**CRITICAL CONSTRAINT**: Create a maximum of **5 Playwright test cases** total.

**Counting Rules:**
- Each `test(...)` or `it(...)` block counts as 1 test
- Aim for 3-5 tests total
- Include at least 1 error-path test within the 3-5 total

**If more than 5 candidate scenarios exist:**
- Select the **highest-risk 5** journeys
- List deferred scenarios in a comment (not as tests)
- **DO NOT** create more than 5 tests

**Before finishing:**
- Count all `test(...)` / `it(...)` blocks created
- If count > 5, reduce to the 5 most critical
- Do not claim "small scope" with > 5 tests

### 3. Review Existing UI Tests

Check what UI tests already exist:

```bash
# List existing UI test files
find packages/frontend/tests/ui -name "*.spec.js"

# View existing test content
cat packages/frontend/tests/ui/e2e.spec.js
```

Understand:
- What journeys are already covered
- What Page Object Models exist
- What needs to be added or updated

### 4. Use Page Object Model (POM)

**Page Object Model Pattern:**
- Put reusable UI interactions in page object classes/helpers
- Keep test files focused on scenario intent and assertions
- Avoid duplicating selectors and interaction flows across tests

**Example Structure:**
```
tests/ui/
├── pages/
│   ├── TodoPage.js          # Page object with reusable interactions
│   └── BasePage.js          # Shared utilities
└── e2e.spec.js              # Test scenarios
```

**Create or Update Page Objects:**

```javascript
// tests/ui/pages/TodoPage.js
export class TodoPage {
  constructor(page) {
    this.page = page;
  }

  // Selectors (stable, accessibility-first)
  get todoInput() {
    return this.page.getByRole('textbox', { name: /add.*todo/i });
  }

  get addButton() {
    return this.page.getByRole('button', { name: /add/i });
  }

  getTodoByTitle(title) {
    return this.page.getByRole('listitem').filter({ hasText: title });
  }

  // Actions (reusable interactions)
  async goto() {
    await this.page.goto('http://localhost:3000');
  }

  async addTodo(title) {
    await this.todoInput.fill(title);
    await this.addButton.click();
    await this.page.getByRole('listitem').filter({ hasText: title }).waitFor();
  }

  async toggleTodo(title) {
    const todo = this.getTodoByTitle(title);
    await todo.getByRole('checkbox').click();
  }

  async deleteTodo(title) {
    const todo = this.getTodoByTitle(title);
    await todo.getByRole('button', { name: /delete/i }).click();
    await this.page.getByRole('listitem').filter({ hasText: title }).waitFor({ state: 'detached' });
  }

  // Assertions
  async expectTodoVisible(title) {
    await expect(this.getTodoByTitle(title)).toBeVisible();
  }

  async expectTodoCompleted(title) {
    const todo = this.getTodoByTitle(title);
    await expect(todo.getByRole('checkbox')).toBeChecked();
  }
}
```

### 5. Create Test Scenarios

**Test File Structure:**

```javascript
// tests/ui/e2e.spec.js
import { test, expect } from '@playwright/test';
import { TodoPage } from './pages/TodoPage';

test.describe('Todo Application - Critical Journeys', () => {
  let todoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPage(page);
    await todoPage.goto();
  });

  // Test 1: Create journey
  test('should create a new todo', async () => {
    await todoPage.addTodo('Buy groceries');
    await todoPage.expectTodoVisible('Buy groceries');
  });

  // Test 2: Toggle journey
  test('should toggle todo completion', async () => {
    await todoPage.addTodo('Walk dog');
    await todoPage.toggleTodo('Walk dog');
    await todoPage.expectTodoCompleted('Walk dog');
  });

  // Test 3: Delete journey
  test('should delete a todo', async ({ page }) => {
    await todoPage.addTodo('Read book');
    await todoPage.deleteTodo('Read book');
    await todoPage.expectTodoCount(0);
  });

  // Test 4: Edit journey
  test('should edit todo title', async () => {
    await todoPage.addTodo('Original title');
    await todoPage.editTodo('Original title', 'Updated title');
    await todoPage.expectTodoVisible('Updated title');
  });

  // Test 5: Error handling (critical error path)
  test('should show validation error for empty title', async ({ page }) => {
    await todoPage.addButton.click();
    await expect(page.getByText(/title.*required/i)).toBeVisible();
    await todoPage.expectTodoCount(0);
  });
});

// DEFERRED SCENARIOS (not implemented):
// - Filter active todos
// - Filter completed todos
// - Clear all completed todos
// - Persist todos after page refresh
```

### 6. Use Stable Selectors

**Selector Priority (Best → Worst):**
1. `getByRole` - Accessibility-first, semantic ✅ BEST
2. `getByLabelText` - Form fields with labels
3. `getByPlaceholderText` - Input placeholders
4. `getByText` - Visible text content
5. `getByTestId` - Explicit test IDs (last resort)
6. Avoid: CSS selectors (brittle)

**Examples:**
```javascript
// ✅ BEST: Role-based
page.getByRole('button', { name: /add/i })
page.getByRole('textbox', { name: /title/i })
page.getByRole('listitem')

// ✅ GOOD: Label/text-based
page.getByLabelText('Todo title')
page.getByText('No todos yet')

// ❌ AVOID: CSS selectors
page.locator('.todo-item') // Brittle
```

### 7. Use State-Based Waits

**Never use arbitrary timeouts. Always wait for specific conditions:**

```javascript
// ✅ CORRECT: Wait for element state
await page.getByRole('listitem').waitFor({ state: 'visible' });
await page.getByText('Loading...').waitFor({ state: 'hidden' });
await page.getByRole('button').waitFor({ state: 'attached' });

// ✅ CORRECT: Built-in auto-waiting
await page.getByRole('button').click(); // Auto-waits for actionability
await expect(page.getByText('Done')).toBeVisible(); // Built-in wait

// ❌ WRONG: Arbitrary timeout
await page.waitForTimeout(2000); // Never do this - flaky!
```

### 8. Ensure Test Isolation

Each test should:
- Create its own data (don't depend on other tests)
- Run independently (any order)
- Clean up after itself (if needed)

```javascript
test.beforeEach(async ({ page }) => {
  // Fresh start for each test
  await page.goto('http://localhost:3000');
  // Reset state if needed
});

test('create todo', async () => {
  // This test creates its own todo
  await todoPage.addTodo('My todo');
  // No dependency on other tests
});

test('delete todo', async () => {
  // This test creates what it needs FIRST
  await todoPage.addTodo('Todo to delete');
  await todoPage.deleteTodo('Todo to delete');
  // Independent of other tests
});
```

### 9. Verify Test Count Limit

**Before finishing:**

1. Count all `test(...)` or `it(...)` blocks
2. Ensure count is ≤ 5
3. If > 5, reduce to the 5 most critical
4. List remaining scenarios as comments (deferred)

**Example:**
```javascript
// Created 5 tests (at limit):
// 1. Create todo
// 2. Toggle todo
// 3. Delete todo
// 4. Edit todo
// 5. Validation error

// DEFERRED (not implemented):
// - Filter todos
// - Clear completed
// - Persistence
```

### 10. Report Files and Coverage

Provide a summary of what was created:

```markdown
## UI Tests Created

### Files Changed:
- tests/ui/pages/TodoPage.js (created/updated)
- tests/ui/e2e.spec.js (created/updated)

### Test Scenarios Covered (5/5 limit):
1. ✅ Create todo - User adds new todo to list
2. ✅ Toggle todo - User marks todo complete/incomplete
3. ✅ Delete todo - User removes todo from list
4. ✅ Edit todo - User modifies existing todo title
5. ✅ Validation error - User sees error for empty title (error path)

### Deferred Scenarios:
- Filter active/completed todos
- Clear all completed todos
- Persistence after refresh

### Next Steps:
Run UI tests with: /run-ui-tests
```

## Output Format

```markdown
## UI Tests Created for Critical Journeys

### Page Objects:
- [x] TodoPage.js - Reusable interactions and selectors
- [x] [Other page objects if created]

### Test Files:
- [x] e2e.spec.js - Critical journey tests

### Test Coverage (X/5 limit):
1. ✅ [Journey 1] - [Description]
2. ✅ [Journey 2] - [Description]
3. ✅ [Journey 3] - [Description]
4. ✅ [Journey 4] - [Description]
5. ✅ [Journey 5] - [Description]

### Selectors Used:
- Accessibility-first (getByRole): ✅
- Stable waits (state-based): ✅
- No arbitrary timeouts: ✅

### Test Isolation:
- Each test independent: ✅
- No shared state: ✅
- Fresh setup in beforeEach: ✅

### Deferred Scenarios:
[List any scenarios not implemented due to 5-test limit]

### Next Command:
/run-ui-tests
```

## Important Reminders

- ✅ **Maximum 5 Playwright tests** (hard limit)
- ✅ Include at least 1 error-path test
- ✅ Use Page Object Model (POM)
- ✅ Prefer accessibility selectors (getByRole)
- ✅ Use state-based waits (no arbitrary timeouts)
- ✅ Ensure test isolation (no dependencies)
- ✅ Count tests before finishing
- ⚠️ If > 5 scenarios, select the 5 highest-risk
- ⚠️ List deferred scenarios (don't implement)

Tests should be deterministic, isolated, readable, and easy to debug.
