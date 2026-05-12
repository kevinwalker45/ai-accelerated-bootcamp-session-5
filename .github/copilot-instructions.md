# Copilot Instructions - TODO Application

## Project Context

This is a full-stack TODO application with:
- **Frontend**: React with Material-UI, React Query for state management
- **Backend**: Express API with in-memory data store
- **Development Approach**: Iterative, feedback-driven development with AI assistance
- **Current Phase**: Backend stabilization and frontend feature completion

## Documentation References

Always consult these documentation files to understand the project:

- [docs/project-overview.md](../docs/project-overview.md) - Architecture, tech stack, and structure
- [docs/testing-guidelines.md](../docs/testing-guidelines.md) - Test patterns and standards
- [docs/workflow-patterns.md](../docs/workflow-patterns.md) - Development workflow guidance

## Development Principles

### Test-Driven Development (TDD)

Follow the Red-Green-Refactor cycle:
1. **Red**: Write a failing test first
2. **Green**: Implement minimal code to pass the test
3. **Refactor**: Improve code quality while keeping tests green

### Incremental Changes

- Make small, testable modifications
- One feature or fix at a time
- Verify each change with tests before proceeding

### Systematic Debugging

- Use test failures as diagnostic guides
- Understand the error before implementing fixes
- Validate assumptions with targeted tests

### Validation Before Commit

- All tests must pass (`npm test`)
- No lint errors (`npm run lint`)
- Manual browser testing for UI changes
- Code reviewed for quality and standards

## Testing Scope

This project uses multiple testing levels for comprehensive quality:

### Backend Testing
- **Jest + Supertest** for API endpoint testing
- Unit tests for individual functions
- Integration tests for full request/response cycles

### Frontend Testing
- **React Testing Library** for component unit and integration tests
- Test user behavior, not implementation details
- Query by accessibility roles and labels
- Material-UI components tested with semantic queries

### UI End-to-End Testing
- **Playwright** for critical user journey automation
- 3-5 tests covering core workflows (create, edit, toggle, delete todos)
- Stable selectors based on roles and visible text
- State-based waits, no arbitrary delays
- Isolated tests with deterministic data

### Manual Browser Testing
- Exploratory validation of user workflows
- Visual verification of UI interactions
- Cross-browser compatibility checks
- Complementary to automated testing

**Why this scope?**
- Unit/integration tests provide fast feedback on logic and behavior
- UI tests validate critical workflows actually work in the browser
- Manual testing catches edge cases and provides exploratory validation
- Combined approach ensures both speed and confidence

## Testing Approach by Context

**Backend API Changes**:
1. Write Jest test FIRST (RED)
2. Run test and see it fail
3. Implement code to pass the test (GREEN)
4. Refactor for quality (REFACTOR)
5. This is true TDD: Test first, then code

**Frontend Component Features**:
1. Write React Testing Library test FIRST for component behavior (RED)
2. Run test and see it fail
3. Implement component code to pass the test (GREEN)
4. Refactor for quality (REFACTOR)
5. Follow up with manual browser testing for full UI flows
6. This is true TDD: Test first, then code

**UI End-to-End Tests**:
- Playwright tests for critical user journeys
- Managed by test-engineer agent (not tdd-developer)
- Run with `npm run test:ui`

## Workflow Patterns

### 1. TDD Workflow (Primary Development Pattern)

```
Write/Fix Test → Run Test → Fail (RED) → Implement Code → Pass (GREEN) → Refactor → Repeat
```

**Steps**:
1. Understand requirements from test description
2. Write the test first (or read existing failing test)
3. Run test and confirm it fails
4. Implement minimal code to make it pass
5. Verify test passes
6. Refactor code for quality
7. Re-run tests to ensure green
8. Move to next test

**Scope Boundary**: Focus ONLY on making tests pass. Do not fix lint errors, remove console.logs, or clean up unused variables unless they break tests.

### 2. Code Quality Workflow

```
Run Lint → Categorize Issues → Fix Systematically → Re-validate
```

**Steps**:
1. Run `npm run lint` to identify all issues
2. Categorize by type (unused vars, missing dependencies, etc.)
3. Fix one category at a time
4. Re-run lint to verify fixes
5. Ensure tests still pass after quality improvements

**When to Use**: After TDD cycle is complete and tests are green.

### 3. Integration Workflow

```
Identify Issue → Debug → Test → Fix → Verify End-to-End
```

**Steps**:
1. Reproduce the issue
2. Debug with console logs and test isolation
3. Write test to capture the bug (if not exists)
4. Fix the underlying code
5. Verify all tests pass
6. Test manually in browser

### 4. UI Testing Workflow

```
Define Journeys → Create UI Tests → Run → Debug Failures → Validate Coverage
```

**Steps**:
1. Identify critical user journeys (create, edit, delete, etc.)
2. Write Playwright tests with stable selectors
3. Run tests with `npm run test:ui`
4. Debug failures with screenshots and traces
5. Validate test coverage of core workflows

**Note**: UI tests are managed by the test-engineer agent.

## Agent Usage

Use specialized agents for specific workflows:

### tdd-developer Agent

**Use for**:
- Backend API implementation following TDD
- Frontend component development following TDD
- Writing and fixing unit/integration tests (Jest, React Testing Library)
- Red-Green-Refactor cycles
- Making failing tests pass

**Do NOT use for**:
- Creating or running Playwright UI tests
- Fixing lint errors (use code-reviewer)
- UI test failure triage (use test-engineer)

### code-reviewer Agent

**Use for**:
- Addressing ESLint errors
- Code quality improvements
- Removing unused variables
- Fixing linting issues
- Code cleanup after TDD cycle

**When**: After tests are green and TDD cycle is complete.

### test-engineer Agent

**Use for**:
- Creating Playwright UI tests
- Running UI test suites (`npm run test:ui`)
- Debugging UI test failures
- Analyzing test isolation issues
- Validating end-to-end workflows

**Owns**: All Playwright-related testing activities.

## Memory System

This project uses a two-tier memory system to track discoveries and maintain context across development sessions:

### Persistent Memory
**Location**: This file (`.github/copilot-instructions.md`)

**Contains**: Foundational principles, workflows, and testing strategies that rarely change.

### Working Memory
**Location**: `.github/memory/` directory

**Contains**: Session-specific discoveries, code patterns, and active development notes.

**Files**:
- **`session-notes.md`** (✅ Committed) - Historical summaries of completed sessions
  - What was accomplished, key findings, decisions made, outcomes
  - Updated at the end of each development session
  - Provides context for what has been done and why

- **`patterns-discovered.md`** (✅ Committed) - Reusable code patterns and solutions
  - Document recurring patterns discovered during development
  - Each pattern includes: context, problem, solution, example, related files
  - Referenced when implementing similar features

- **`scratch/working-notes.md`** (❌ Not committed) - Active session scratchpad
  - Current task, approach, key findings, decisions, blockers, next steps
  - Write freely during active development
  - At session end, extract key findings into session-notes.md
  - Kept ephemeral (in .gitignore) to reduce friction

### How to Use Memory During Development

**During TDD Workflow**:
- Check `patterns-discovered.md` for similar patterns before implementing
- Note non-obvious solutions in `scratch/working-notes.md`
- Document reusable patterns when refactoring

**During Debugging**:
- Track hypotheses and attempts in `scratch/working-notes.md`
- When root cause is found, note it in "Key Findings"
- If bug reveals a pattern, add to `patterns-discovered.md`

**End of Session**:
- Review `scratch/working-notes.md`
- Summarize accomplishments in `session-notes.md`
- Extract reusable patterns into `patterns-discovered.md`
- Clear or archive scratch notes for next session

**Reference in Prompts**:
When asking Copilot for help, reference memory files for context-aware suggestions:
- "Check patterns-discovered.md for our validation approach"
- "Review session-notes.md to see what we've already tried"

**For detailed guidance**, see [.github/memory/README.md](memory/README.md)

## Workflow Utilities

### GitHub CLI Commands

GitHub CLI (`gh`) is available for workflow automation:

**List open issues**:
```bash
gh issue list --state open
```

**Get issue details**:
```bash
gh issue view <issue-number>
```

**Get issue with comments**:
```bash
gh issue view <issue-number> --comments
```

**Finding exercise steps**:
- Main exercise issue has "Exercise:" in the title
- Individual steps are posted as comments on the main issue
- Use these commands when `/execute-step` or `/validate-step` prompts are invoked

**Available to**: All agent modes and workflows.

## Git Workflow

### Conventional Commits

Use conventional commit format for clear history:

- `feat:` - New feature (e.g., `feat: add todo completion toggle`)
- `fix:` - Bug fix (e.g., `fix: correct validation for empty title`)
- `test:` - Test changes (e.g., `test: add integration tests for DELETE endpoint`)
- `chore:` - Maintenance (e.g., `chore: update dependencies`)
- `docs:` - Documentation (e.g., `docs: update testing guidelines`)
- `refactor:` - Code refactoring (e.g., `refactor: simplify error handling`)
- `style:` - Code style/formatting (e.g., `style: fix ESLint errors`)

### Branch Strategy

- **Feature branches**: `feature/<descriptive-name>`
  - Example: `feature/add-todo-validation`
- **Bug fix branches**: `fix/<descriptive-name>`
  - Example: `fix/delete-endpoint-error`

### Git Commands

**Stage all changes**:
```bash
git add .
```

**Commit with conventional format**:
```bash
git commit -m "feat: implement POST /api/todos endpoint"
```

**Push to feature branch**:
```bash
git push origin <branch-name>
```

**Always**:
1. Stage all changes before committing
2. Use descriptive commit messages
3. Push to the correct branch
4. Ensure tests pass before pushing

## Summary

When working on this TODO application:

1. **Follow TDD**: Write tests first, implement to pass, refactor
2. **Use the right agent**: tdd-developer for implementation, code-reviewer for quality, test-engineer for UI tests
3. **Consult docs**: Reference project-overview.md, testing-guidelines.md, and workflow-patterns.md
4. **Test at all levels**: Unit, integration, and UI end-to-end
5. **Commit systematically**: Use conventional commits and feature branches
6. **Validate before commit**: All tests green, no lint errors

Let tests guide implementation, and use AI assistance to accelerate the feedback cycle.
