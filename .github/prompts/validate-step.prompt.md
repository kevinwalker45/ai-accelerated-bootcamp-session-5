---
description: "Validate that all success criteria for the current step are met"
agent: "code-reviewer"
tools: ['codebase', 'search', 'read', 'execute', 'web', 'todo']
---

# Validate Step Success Criteria

Validate that all success criteria for a specific exercise step are met using the **code-reviewer** agent.

## Inputs

- **Step Number** (REQUIRED): ${input:step-number:Enter step number (e.g., 5-0, 5-1, 5-2)}

## Instructions

### 1. Find the Main Exercise Issue

Use GitHub CLI to find the exercise issue:

```bash
# List open issues (look for "Exercise:" in title)
gh issue list --state open
```

The main exercise issue will have "Exercise:" in the title. Note the issue number.

### 2. Get Issue with Comments

Retrieve the full issue including all comments:

```bash
# Get issue details with comments
gh issue view <issue-number> --comments
```

Exercise steps are typically posted as comments on the main issue.

### 3. Find the Specified Step

Search through the issue content and comments to locate:

```markdown
# Step ${input:step-number}: [Step Title]
```

For example, if validating step `5-1`, look for:
```markdown
# Step 5-1: Implement POST Endpoint
```

### 4. Extract Success Criteria

Within the step content, find the "Success Criteria" section:

```markdown
## Success Criteria
- [ ] Backend server starts without errors
- [ ] POST /api/todos endpoint exists
- [ ] Endpoint returns 201 status code
- [ ] Created todo includes id, title, and completed fields
- [ ] Integration tests pass
```

Extract each criterion for validation.

### 5. Check Each Criterion

For each success criterion, verify against the current workspace state:

**Example Checks:**

**Backend server starts without errors:**
```bash
# Try starting backend
cd packages/backend
npm start
# Should start without errors (Ctrl+C to stop)
```

**Endpoint exists:**
```bash
# Check source code for route definition
grep -r "app.post('/api/todos'" packages/backend/src/
```

**Tests pass:**
```bash
# Run test suite
npm test
```

**Linting clean:**
```bash
# Check for lint errors
npm run lint
```

**UI tests pass (if required):**
```bash
# Run UI tests
npm run test:ui
```

**Files exist:**
```bash
# Check for specific files
ls -la packages/backend/__tests__/app.test.js
```

### 6. Report Validation Results

For each criterion, provide:
- ✅ **PASS** - Criterion is met
- ❌ **FAIL** - Criterion is not met (with specific reason)
- ⚠️ **PARTIAL** - Criterion is partially met (with details)

**Example Validation Report:**

```markdown
## Validation Results: Step 5-1

### Success Criteria Status:

✅ Backend server starts without errors
   - Verified: npm start runs successfully on port 5001

✅ POST /api/todos endpoint exists
   - Found: app.post('/api/todos', ...) in packages/backend/src/app.js:45

✅ Endpoint returns 201 status code
   - Verified: Test "should create a new todo" passes
   - Returns 201 with created todo object

✅ Created todo includes id, title, and completed fields
   - Verified: Response body structure matches expectation
   - Test assertion confirms all fields present

✅ Integration tests pass
   - All tests passing: 8/8 ✅
   - Test suite: packages/backend/__tests__/app.test.js

✅ No ESLint errors
   - npm run lint: 0 errors

### Overall Status: ✅ ALL CRITERIA MET

Step 5-1 is complete and ready for commit.
```

### 7. Provide Specific Guidance for Failures

If any criteria FAIL, provide actionable guidance:

```markdown
## Validation Results: Step 5-1

### Success Criteria Status:

✅ Backend server starts without errors

❌ POST /api/todos endpoint exists
   - ISSUE: Route not found in app.js
   - ACTION: Implement app.post('/api/todos', ...) handler

⚠️ Integration tests pass
   - ISSUE: 2/8 tests failing
   - Failing: "should create todo", "should validate title"
   - ACTION: Fix endpoint implementation to pass these tests

✅ No ESLint errors

### Overall Status: ❌ INCOMPLETE (2 failures)

#### Next Steps:
1. Implement POST /api/todos endpoint in packages/backend/src/app.js
2. Fix failing tests by ensuring endpoint logic is correct
3. Re-run validation: /validate-step 5-1
```

### 8. Determine Next Actions

Based on validation results:

**If ALL criteria PASS:**
```
✅ Step ${input:step-number} is complete!

Next actions:
1. Commit changes: /commit-and-push <branch-name>
2. Move to next step if available
```

**If ANY criteria FAIL:**
```
❌ Step ${input:step-number} is incomplete.

Fix the following issues:
- [Specific issue 1]
- [Specific issue 2]

Then re-run: /validate-step ${input:step-number}
```

## Output Format

```markdown
## Step Validation: ${input:step-number}

### Step Title:
[Step title from issue]

### Success Criteria Results:
[Icon] Criterion 1: [Description]
   - [Verification details]

[Icon] Criterion 2: [Description]
   - [Verification details]

[Continue for all criteria...]

### Overall Status:
[✅ ALL CRITERIA MET | ❌ INCOMPLETE | ⚠️ PARTIAL]

### Summary:
- Total criteria: X
- Passed: Y
- Failed: Z

### Next Actions:
[Appropriate next steps based on results]
```

## Validation Checklist

Common criteria to check:

**Code Implementation:**
- [ ] Required files exist
- [ ] Functions/endpoints implemented
- [ ] Code follows project patterns

**Testing:**
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] UI tests pass (if applicable)
- [ ] No test failures

**Code Quality:**
- [ ] No ESLint errors
- [ ] No compilation errors
- [ ] Code is formatted correctly

**Functionality:**
- [ ] Server starts without errors
- [ ] Features work as expected
- [ ] Error handling in place

**Documentation:**
- [ ] Comments added where needed
- [ ] README updated (if applicable)

## Example Execution

```
User input: step-number = "5-2"

Process:
1. Find exercise issue: #10 "Exercise: Build TODO API"
2. Get issue with comments
3. Search for "# Step 5-2:" in comments
4. Extract success criteria (4 criteria found)
5. Check each criterion:
   - DELETE endpoint exists: ✅
   - Returns 404 when not found: ✅
   - Integration tests pass: ✅
   - No lint errors: ✅
6. Overall: ALL CRITERIA MET
7. Recommend: /commit-and-push feature/delete-endpoint

Result:
Step 5-2 validated successfully. Ready for commit.
```

## Important Notes

- Step number is **REQUIRED** (e.g., "5-0", "5-1", "5-2")
- Use code-reviewer perspective: systematic, thorough validation
- Provide specific, actionable feedback for failures
- Never mark criteria as passing unless verified
- Cross-reference with actual workspace state, not assumptions
