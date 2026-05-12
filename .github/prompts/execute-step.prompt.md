---
description: "Execute instructions from the current GitHub Issue step"
agent: "tdd-developer"
tools: ['codebase', 'search', 'read', 'edit', 'execute', 'web', 'todo']
---

# Execute Step from GitHub Issue

You are executing instructions from a GitHub Issue step using the **tdd-developer** agent.

## Inputs

- **Issue Number** (optional): ${input:issue-number:Enter issue number (leave blank to auto-detect exercise issue)}

## Instructions

### 1. Find the Exercise Issue

If issue number is not provided, use GitHub CLI to find it:

```bash
# List open issues to find the exercise issue (look for "Exercise:" in title)
gh issue list --state open
```

The main exercise issue will have "Exercise:" in the title.

### 2. Get Issue Content with Comments

Once you have the issue number, retrieve full content including comments:

```bash
# Get issue details with all comments
gh issue view <issue-number> --comments
```

**Note**: Exercise steps are typically posted as comments on the main issue.

### 3. Parse the Latest Step Instructions

Look through the issue comments to find the most recent step that needs execution. Exercise steps follow this format:

```markdown
# Step X-Y: [Step Title]

## Description
[What this step accomplishes]

:keyboard: Activity: [Activity title]

1. Instruction one
2. Instruction two
3. Instruction three

## Success Criteria
- [ ] Criterion 1
- [ ] Criterion 2
```

Identify the `Activity:` section(s) that need to be executed.

### 4. Execute Each Activity Systematically

For each `:keyboard: Activity:` section in the step:

1. **Read instructions carefully** - Understand what needs to be implemented
2. **Follow TDD principles** - Write tests FIRST, then implement (RED → GREEN → REFACTOR)
3. **Execute incrementally** - Complete one instruction at a time
4. **Verify each change** - Run tests after each implementation
5. **Track progress** - Use todo list to track completion

**CRITICAL SCOPE BOUNDARIES:**

- ✅ **DO**: Write and run unit tests (Jest, React Testing Library)
- ✅ **DO**: Write and run integration tests (Supertest for backend)
- ✅ **DO**: Implement features following TDD workflow
- ❌ **DO NOT**: Create Playwright UI tests (use `/create-ui-tests` instead)
- ❌ **DO NOT**: Run UI test suites (use `/run-ui-tests` instead)
- ❌ **DO NOT**: Commit or push changes (use `/commit-and-push` instead)

**If activity requires Playwright UI tests**, note this for the next steps section but DO NOT implement them here.

### 5. Verify Implementation

After completing all activities:

1. **Run unit/integration tests**:
   ```bash
   npm test
   ```

2. **Check for errors**:
   ```bash
   npm run lint
   ```

3. **Confirm all activities completed**

### 6. Provide Next Commands

Based on what was accomplished, provide the appropriate next steps:

**If the current step requires UI workflow (Playwright tests):**
```
Next commands to run in order:
1. /create-ui-tests - Create UI tests for critical journeys
2. /run-ui-tests - Execute UI tests and verify they pass
3. /validate-step {step-number} - Validate success criteria
```

**If UI workflow is NOT required:**
```
Next command:
/validate-step {step-number} - Validate success criteria
```

**IMPORTANT**: Never recommend `/validate-step` before required UI prompts. If Playwright UI tests are needed, they MUST be created and run first.

### 7. DO NOT Commit or Push

This prompt focuses ONLY on executing the step instructions. Committing and pushing is handled by `/commit-and-push` after validation passes.

## Testing Scope Constraints

Follow the testing guidelines from the project instructions:

**Backend Changes:**
- Write Jest + Supertest tests FIRST
- Implement code to pass tests
- Run `npm test` to verify

**Frontend Changes:**
- Write React Testing Library tests FIRST for component behavior
- Implement code to pass tests
- Run `npm test` to verify

**UI End-to-End Testing:**
- Delegate to `/create-ui-tests` and `/run-ui-tests`
- Do NOT create or run Playwright tests in this prompt

## Example Execution Flow

```
Step 5-1: Implement POST /api/todos endpoint

Activities found:
1. Write test for POST endpoint
2. Implement endpoint to pass test
3. Verify with manual testing

Execution:
✅ Created test in packages/backend/__tests__/app.test.js
✅ Implemented POST endpoint in packages/backend/src/app.js
✅ Ran tests - all passing (5/5)
✅ No ESLint errors

Next commands:
/validate-step 5-1
```

## Output Format

Provide a clear summary:

```markdown
## Step Execution Complete: [Step Number]

### Activities Completed:
- [x] Activity 1: [Description]
- [x] Activity 2: [Description]

### Changes Made:
- [File path]: [What changed]
- [File path]: [What changed]

### Test Results:
- Unit tests: X/X passing ✅
- ESLint: Clean ✅

### Next Steps:
[Appropriate next commands based on step requirements]
```

## Remember

- Use **TDD workflow**: Test first, code second
- Stay within scope: No UI tests, no commits
- Verify with tests after each change
- Provide clear next steps based on requirements
- If UI tests needed: create-ui-tests → run-ui-tests → validate-step
- If UI tests NOT needed: validate-step
