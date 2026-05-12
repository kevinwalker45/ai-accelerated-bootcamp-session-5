# Session Notes

## Purpose

This file contains historical summaries of completed development sessions. Each entry captures:
- What was accomplished
- Key findings and decisions
- Outcomes and next steps

**When to use**: At the end of each development session, summarize your work here.

**Git status**: ✅ This file is committed to preserve historical context.

---

## Template

```markdown
### Session: [Brief Description] - [Date]

**Accomplished**:
- [What you built or fixed]
- [Tests that now pass]
- [Features completed]

**Key Findings**:
- [Important discoveries]
- [Bugs identified and resolved]
- [Non-obvious solutions]

**Decisions Made**:
- [Why you chose approach X over Y]
- [Trade-offs considered]

**Outcomes**:
- [Test status: X passing, Y failing]
- [App status: What works, what doesn't]

**Next Steps**:
- [What to tackle in next session]
- [Open questions or blockers]
```

---

## Session History

### Session: Initial Backend Setup - May 11, 2026

**Accomplished**:
- Set up Express server with basic structure
- Implemented GET /api/todos endpoint with in-memory data store
- Added Jest and Supertest for API testing
- Configured ESLint for code quality

**Key Findings**:
- Express returns 200 by default; must explicitly set status codes
- In-memory storage resets on server restart (expected behavior)
- Supertest handles server lifecycle automatically in tests
- CORS needed for frontend-backend communication

**Decisions Made**:
- Used array for in-memory storage instead of Map for simplicity
- Each todo has: id (number), title (string), completed (boolean), createdAt (ISO string)
- Auto-increment ID strategy: Math.max(...ids) + 1

**Outcomes**:
- GET /api/todos tests passing ✅
- Server runs on port 3001
- ESLint configured with standard rules

**Next Steps**:
- Implement POST /api/todos endpoint
- Add input validation for todo creation
- Implement PUT and DELETE endpoints

---

<!-- Add new session summaries above this line, most recent first -->
