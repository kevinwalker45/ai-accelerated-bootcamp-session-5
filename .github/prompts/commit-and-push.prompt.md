---
description: "Analyze changes, generate commit message, and push to feature branch"
tools: ['read', 'execute', 'todo']
---

# Commit and Push Changes

Analyze current changes, generate a conventional commit message, and push to a feature branch.

## Inputs

- **Branch Name** (REQUIRED): ${input:branch-name:Enter feature branch name (e.g., feature/add-todo-endpoint)}

## Instructions

### 1. Verify Branch Name

Ensure a branch name is provided. If not, **stop and ask the user**.

Branch naming conventions:
- Feature: `feature/<descriptive-name>`
- Fix: `fix/<descriptive-name>`

Examples:
- `feature/add-todo-validation`
- `fix/delete-endpoint-error`
- `feature/implement-edit-todo`

### 2. Check for Required UI Tests (If Applicable)

Before committing, verify if the current step requires UI workflow:

**If UI tests are required:**
- Confirm `npm run test:ui` has been run successfully, OR
- Confirm `/run-ui-tests` has been executed successfully in the current chat

If UI tests are required but not yet run, **stop and prompt**:
```
UI tests are required before committing. Please run:
/run-ui-tests

Then retry this commit.
```

### 3. Analyze Changes

Review what has changed:

```bash
# See status of changes
git status

# View detailed diff
git diff

# Check staged vs unstaged
git diff --cached
```

Understand:
- Which files changed
- What functionality was added/modified
- Whether changes are backend, frontend, tests, or docs

### 4. Generate Conventional Commit Message

Based on the changes, create a commit message following conventional commit format:

**Format:**
```
<type>: <description>

[optional body]
```

**Types:**
- `feat:` - New feature (e.g., `feat: add POST /api/todos endpoint`)
- `fix:` - Bug fix (e.g., `fix: correct validation for empty title`)
- `test:` - Test changes (e.g., `test: add integration tests for DELETE endpoint`)
- `chore:` - Maintenance (e.g., `chore: update dependencies`)
- `docs:` - Documentation (e.g., `docs: update API documentation`)
- `refactor:` - Code refactoring (e.g., `refactor: simplify error handling`)
- `style:` - Code style/formatting (e.g., `style: fix ESLint errors`)

**Examples:**
```
feat: implement POST /api/todos endpoint

- Add route handler for creating todos
- Validate required title field
- Return 201 with created todo
- Add integration tests

---

test: add Playwright tests for todo CRUD operations

- Create todo journey test
- Toggle todo completion test
- Delete todo test
- Edit todo test (error path)

---

fix: parse ID parameter correctly in DELETE endpoint

- Convert string ID to number before comparison
- Return 404 when todo not found
- Add test for invalid ID format
```

### 5. Create or Switch to Branch

```bash
# Check current branch
git branch

# Create and switch to feature branch (if doesn't exist)
git checkout -b ${input:branch-name}

# OR switch to existing branch
git checkout ${input:branch-name}
```

**CRITICAL**: Only use the user-provided branch name. Never commit to `main`.

### 6. Stage All Changes

```bash
# Stage all changes
git add .
```

Verify staged changes:
```bash
git status
```

### 7. Commit with Generated Message

```bash
# Commit with the conventional commit message
git commit -m "<generated commit message>"
```

### 8. Push to Remote Branch

```bash
# Push to the feature branch
git push origin ${input:branch-name}
```

If this is a new branch (first push):
```bash
git push -u origin ${input:branch-name}
```

### 9. Verify Push

After pushing, confirm:
- Changes are on remote
- Branch is visible in GitHub
- Commit message is descriptive

You can verify with:
```bash
# See remote branches
git branch -r

# View recent commits
git log --oneline -5
```

## Output Format

Provide a clear summary:

```markdown
## Changes Committed and Pushed

### Branch: `${input:branch-name}`

### Commit Message:
```
<type>: <description>

[body if applicable]
```

### Files Changed:
- [file path] - [change summary]
- [file path] - [change summary]

### Remote Status:
✅ Pushed to origin/${input:branch-name}

### Next Steps:
- Continue with next exercise step, OR
- Create pull request if exercise complete
```

## Important Reminders

- ✅ **ALWAYS** use the user-provided branch name
- ❌ **NEVER** commit to `main` or any other branch
- ✅ Stage all changes with `git add .`
- ✅ Use conventional commit format
- ✅ Ensure UI tests run if required by the step
- ✅ Push to the correct remote branch

## Example Execution

```
User provides branch: feature/add-todo-crud

Steps:
1. ✅ Check git diff - backend endpoint changes detected
2. ✅ Generate message: "feat: add POST /api/todos endpoint"
3. ✅ Create branch: git checkout -b feature/add-todo-crud
4. ✅ Stage: git add .
5. ✅ Commit: git commit -m "feat: add POST /api/todos endpoint"
6. ✅ Push: git push -u origin feature/add-todo-crud

Result:
Changes committed to feature/add-todo-crud and pushed to remote ✅
```

## Error Handling

**If branch name not provided:**
```
❌ Branch name is required. Please provide a feature branch name.

Examples:
- feature/add-validation
- fix/api-error-handling
- feature/ui-tests
```

**If UI tests required but not run:**
```
❌ UI tests are required before committing.

Please run: /run-ui-tests
Then retry: /commit-and-push <branch-name>
```

**If conflicts exist:**
```
⚠️ Merge conflicts detected. Resolve conflicts before committing:
1. Review conflicted files
2. Resolve conflicts manually
3. Stage resolved files: git add <file>
4. Retry commit
```
