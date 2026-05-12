---
description: "Run UI tests and summarize failures"
agent: "test-engineer"
tools: ['read', 'execute', 'todo']
---

# Run UI Tests and Summarize Results

Execute Playwright UI test suite and provide clear pass/fail summary with failure classification using the **test-engineer** agent.

## Prerequisites

### REQUIRED: Install Playwright Dependencies

**Before running UI tests for the first time (or after container rebuild)**, you MUST install Playwright with dependencies:

```bash
# Run from repository root
npm run test:ui:install --workspace=frontend
```

**What this does:**
- Installs Playwright browsers (Chromium)
- Installs system dependencies required by Chromium
- Performs automatic bounded Ubuntu repo remediation for common Yarn key issues
- Includes one retry on transient failures

**Ubuntu/Linux Environment Notes:**
- The `test:ui:install` script includes automatic remediation for the Yarn GPG key issue
- The remediation is bounded: it only targets the specific Yarn repository issue
- Do NOT perform ad-hoc package hunting or broad OS troubleshooting
- If install still fails after automated remediation and retry, STOP and report an environment blocker

**If install fails:**
```
❌ Playwright install failed after automated remediation.

Error: [Key error lines from output]

This is an ENVIRONMENT BLOCKER.

Actions:
1. Review the error output above
2. Check if system dependencies are unavailable
3. Report to instructor/admin for environment fix

DO NOT proceed with UI test execution until install succeeds.
```

**Install must succeed before running tests.** Do not continue if `test:ui:install` fails.

## Instructions

### 1. Ensure Backend and Frontend Are Running

UI tests require both servers to be running:

**Start from repository root:**
```bash
# Start both backend and frontend concurrently
npm start
```

This starts:
- Backend on port 5001
- Frontend on port 3000

**Verify servers are running:**
```bash
# Check if processes are listening
lsof -i :5001  # Backend
lsof -i :3000  # Frontend
```

If servers are not running, start them before proceeding.

### 2. Run UI Test Suite

Execute Playwright tests:

```bash
# Run from repository root or frontend directory
npm run test:ui --workspace=frontend

# OR from frontend directory
cd packages/frontend
npm run test:ui
```

**Other useful commands:**
```bash
# Run in headed mode (see browser)
npm run test:ui -- --headed

# Run specific test file
npm run test:ui -- e2e.spec.js

# Run specific test by name
npm run test:ui -- -g "should create a new todo"

# Generate trace for debugging
npm run test:ui -- --trace on
```

### 3. Capture Test Output

Record the full test output including:
- Total tests run
- Tests passed
- Tests failed
- Test duration
- Error messages for failures

**Example Output:**
```
Running 5 tests using 1 worker

  ✓ tests/ui/e2e.spec.js:10:5 › should create a new todo (1.2s)
  ✓ tests/ui/e2e.spec.js:15:5 › should toggle todo completion (0.8s)
  ✗ tests/ui/e2e.spec.js:20:5 › should delete a todo (2.1s)
  ✓ tests/ui/e2e.spec.js:25:5 › should edit todo title (1.5s)
  ✗ tests/ui/e2e.spec.js:30:5 › should show validation error (0.9s)

  2 failed
    tests/ui/e2e.spec.js:20:5 › should delete a todo
    tests/ui/e2e.spec.js:30:5 › should show validation error
  
  3 passed (6.5s)
```

### 4. Summarize Results

Provide a clear, structured summary:

```markdown
## UI Test Results

**Date**: May 12, 2026
**Duration**: 6.5s
**Total Tests**: 5

### Pass/Fail Summary:
✅ **PASSED**: 3 tests
❌ **FAILED**: 2 tests
⏭️ **SKIPPED**: 0 tests

### Passing Tests:
1. ✅ Create new todo
2. ✅ Toggle todo completion
3. ✅ Edit todo title

### Failing Tests:
1. ❌ Delete todo
2. ❌ Show validation error

**Pass Rate**: 60% (3/5)
```

### 5. Classify Failures

For **EACH** failing test, determine the root cause category:

**Classification Categories:**

1. **APPLICATION DEFECT** (Bug in app code)
   - Feature not implemented
   - Logic error in application
   - Missing UI element
   - Incorrect behavior
   - **Action**: File bug, switch to tdd-developer

2. **TEST DEFECT** (Bug in test code)
   - Selector doesn't match UI
   - Assertion is incorrect
   - Test logic has errors
   - Flaky waits or timing
   - **Action**: Fix test code

3. **ENVIRONMENT DEFECT** (Setup/config issue)
   - Server not running
   - Port conflict
   - Missing dependencies
   - Browser compatibility
   - **Action**: Fix environment, re-run

**Classification Process:**
```
For each failure:
1. Read error message
2. Review test code
3. Review application code
4. Determine which is wrong
5. Classify and recommend action
```

### 6. Provide Detailed Failure Analysis

For each failing test:

```markdown
### Failure 1: Delete todo

**Location**: tests/ui/e2e.spec.js:20

**Error**:
```
Error: locator.click: Target closed
  waiting for getByRole('button', { name: /delete/i })
```

**Analysis**:
- Test expects a delete button on each todo item
- Selector: `getByRole('button', { name: /delete/i })`
- Error: Button not found

**Classification**: APPLICATION DEFECT

**Root Cause**: Delete button is not implemented in the UI

**Recommended Action**:
Switch to @tdd-developer to implement delete button:
1. Add delete button to TodoItem component
2. Add onClick handler for deletion
3. Update backend to handle DELETE request
4. Re-run UI test to verify fix
```

**Example Classifications:**

```markdown
### Failure 2: Show validation error

**Location**: tests/ui/e2e.spec.js:30

**Error**:
```
Error: expect(locator).toBeVisible()
  Expected: "Title is required" to be visible
  Received: Element not found
```

**Analysis**:
- Test expects validation error message
- Error message text: "Title is required"
- Application shows different text: "Please enter a title"

**Classification**: TEST DEFECT

**Root Cause**: Test assertion uses wrong error message text

**Recommended Action**:
Update test assertion to match actual error text:
```javascript
// Change from:
await expect(page.getByText('Title is required')).toBeVisible();

// To:
await expect(page.getByText(/please enter.*title/i)).toBeVisible();
```
```

### 7. Overall Status and Next Steps

**If ALL tests pass:**
```
✅ All UI tests passing!

Journey coverage validated:
- Create: ✅
- Toggle: ✅
- Delete: ✅
- Edit: ✅
- Validation: ✅

Next steps:
1. Run /validate-step {step-number} to check success criteria
2. If validation passes, commit: /commit-and-push <branch-name>
```

**If ANY tests fail:**
```
❌ UI tests failing (X/Y passing)

Failures by category:
- APPLICATION DEFECTS: X failures
  → Switch to @tdd-developer to fix app code
- TEST DEFECTS: Y failures
  → Fix test code, re-run tests
- ENVIRONMENT DEFECTS: Z failures
  → Fix environment, re-run tests

Next steps:
1. Address failures based on classification
2. Re-run tests: /run-ui-tests
3. Once all pass, validate: /validate-step {step-number}
```

## Output Format

```markdown
## UI Test Execution Summary

**Test Suite**: Playwright UI Tests
**Date**: [Date]
**Duration**: [Time]

### Results Overview:
- Total: X tests
- Passed: Y tests ✅
- Failed: Z tests ❌
- Skipped: W tests ⏭️

### Passing Tests:
1. ✅ [Test name] - [Journey description]
2. ✅ [Test name] - [Journey description]
[...]

### Failing Tests:
1. ❌ [Test name] - [Classification]
2. ❌ [Test name] - [Classification]
[...]

### Detailed Failure Analysis:

#### Failure 1: [Test Name]
- **Location**: [File path:line]
- **Error**: [Error message]
- **Classification**: [APPLICATION | TEST | ENVIRONMENT] DEFECT
- **Root Cause**: [Explanation]
- **Recommended Action**: [Specific steps to fix]

[Repeat for each failure]

### Classification Summary:
- APPLICATION DEFECTS: X
- TEST DEFECTS: Y
- ENVIRONMENT DEFECTS: Z

### Next Steps:
[Specific actions based on results]
```

## Common Failure Patterns

### Pattern 1: Element Not Found
```
Error: locator.click: Target closed
```
**Likely**: APPLICATION DEFECT (element doesn't exist)
**Check**: Does the UI element exist? View browser with --headed

### Pattern 2: Assertion Mismatch
```
Error: expect(received).toBe(expected)
  Expected: "3 todos"
  Received: "2 todos"
```
**Likely**: APPLICATION DEFECT (wrong count) OR TEST DEFECT (wrong expectation)
**Check**: What is the actual state? Is the test assumption correct?

### Pattern 3: Timeout
```
Error: Timeout 30000ms exceeded
  waiting for getByText('Success')
```
**Likely**: APPLICATION DEFECT (text never appears) OR ENVIRONMENT DEFECT (request fails)
**Check**: Network tab, server logs, actual UI output

### Pattern 4: Connection Refused
```
Error: net::ERR_CONNECTION_REFUSED
```
**Likely**: ENVIRONMENT DEFECT (server not running)
**Check**: Are backend/frontend servers running?

## Debugging Commands

If failures are unclear:

```bash
# Run in headed mode to see browser
npm run test:ui -- --headed

# Run with debug mode for step-through
npm run test:ui -- --debug

# Generate trace for analysis
npm run test:ui -- --trace on

# Then inspect trace
npx playwright show-trace trace.zip
```

## Important Reminders

- ✅ **ALWAYS** run `test:ui:install` first (or after container rebuild)
- ✅ Ensure backend and frontend servers are running
- ✅ Classify EVERY failure (app, test, or environment)
- ✅ Provide specific action recommendations
- ✅ Use headed mode if failures are unclear
- ❌ Do NOT proceed if install fails - report environment blocker
- ❌ Do NOT guess root cause - analyze systematically
- ❌ Do NOT ignore environment issues

Clear, systematic failure triage helps developers fix issues quickly and correctly.
