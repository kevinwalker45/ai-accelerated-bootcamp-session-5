# Patterns Discovered

## Purpose

This file documents code patterns, solutions, and best practices discovered during development. Each pattern is reusable and project-specific.

**When to use**: When you discover a pattern that solves a problem you (or AI) might encounter again.

**Git status**: ✅ This file is committed as a knowledge base.

---

## Pattern Template

```markdown
### Pattern: [Pattern Name]

**Context**: [When does this pattern apply?]

**Problem**: [What problem does it solve?]

**Solution**: [How to implement it]

**Example**:
\`\`\`javascript
// Code example
\`\`\`

**Related Files**: [Links to files using this pattern]

**Tags**: #backend #validation #testing
```

---

## Documented Patterns

### Pattern: Service Initialization - Empty Array vs Null

**Context**: Initializing in-memory data structures for services (backend API)

**Problem**: Should initial state be `null`, `undefined`, or an empty array `[]`?

**Solution**: Use empty array `[]` for collections
- **Why**: Allows array methods (.map, .filter, .find) to work immediately
- **Why**: Avoids null checks before iteration
- **Why**: Matches expected return type (array of todos)

**Example**:
```javascript
// ✅ GOOD: Empty array initialization
let todos = [];

// Route handler - no null check needed
app.get('/api/todos', (req, res) => {
  res.json(todos); // Always returns array
});

// ❌ BAD: Null initialization
let todos = null;

app.get('/api/todos', (req, res) => {
  res.json(todos || []); // Requires null check everywhere
});
```

**Related Files**: 
- [packages/backend/src/app.js](../../packages/backend/src/app.js)

**Tags**: #backend #initialization #data-structures

---

<!-- Add new patterns below this line -->
