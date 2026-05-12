# Development Memory System

## Purpose

This memory system helps you and AI track patterns, decisions, and lessons learned during development. By maintaining a lightweight, structured memory, you can:

- **Reduce repeated mistakes** - Document solutions to avoid rediscovering them
- **Maintain context** - Keep session-to-session continuity without relying solely on git history
- **Build institutional knowledge** - Accumulate project-specific patterns over time
- **Accelerate AI assistance** - Give Copilot relevant context from past work

## Memory Architecture

### Two Types of Memory

#### 1. Persistent Memory (Foundational)
**Location**: `.github/copilot-instructions.md`

**Contains**:
- Foundational workflows (TDD, linting, debugging)
- Agent usage guidelines
- Testing strategies
- Git workflow patterns

**When to update**: Rarely. Only when core project principles change.

#### 2. Working Memory (Discovery-Driven)
**Location**: `.github/memory/` directory

**Contains**:
- Session summaries (what you accomplished)
- Code patterns discovered during development
- Active session working notes

**When to update**: Frequently. After each session and when you discover something valuable.

---

## Directory Structure

```
.github/memory/
├── README.md                    # This file - explains the system
├── session-notes.md             # Historical session summaries (COMMITTED)
├── patterns-discovered.md       # Accumulated code patterns (COMMITTED)
└── scratch/
    ├── .gitignore               # Ignores all scratch files
    └── working-notes.md         # Active session notes (NOT COMMITTED)
```

### File Purposes

| File | Purpose | Git Status | Update Frequency |
|------|---------|------------|------------------|
| `session-notes.md` | Historical record of completed sessions | ✅ Committed | End of each session |
| `patterns-discovered.md` | Reusable code patterns and solutions | ✅ Committed | When pattern emerges |
| `scratch/working-notes.md` | Active session scratchpad | ❌ Not committed | During active work |

---

## When to Use Each File

### During TDD Workflow (Red-Green-Refactor)

**🔴 RED - Test Fails**
- Check `patterns-discovered.md` for similar test patterns
- Note test structure in `scratch/working-notes.md` under "Current Task"

**🟢 GREEN - Test Passes**
- If you discovered a non-obvious solution, note in `scratch/working-notes.md` → "Key Findings"
- If pattern is reusable, prepare to add to `patterns-discovered.md`

**🔧 REFACTOR - Improve Code**
- Reference `patterns-discovered.md` for established patterns
- Document new patterns if they emerge

### During Linting Workflow

**When fixing errors**:
- If you encounter a confusing ESLint rule, document the correct pattern in `patterns-discovered.md`
- Note any tooling discoveries in `scratch/working-notes.md`

**Example**: *"ESLint complained about missing dependencies in useEffect. Pattern: Always include all variables used inside useEffect in the dependency array."*

### During Debugging Workflow

**When diagnosing issues**:
- Document your hypothesis in `scratch/working-notes.md` → "Approach"
- Track what you tried in "Notes"
- When you find the root cause, note it in "Key Findings"

**When issue is resolved**:
- If the bug reveals a pattern (e.g., "Always validate IDs before array operations"), add to `patterns-discovered.md`

### During Integration Testing

**When testing manually**:
- Track issues found in `scratch/working-notes.md` → "Blockers"
- Document workarounds or fixes in "Decisions Made"

**After session**:
- Summarize what worked into `session-notes.md`
- Extract reusable integration patterns into `patterns-discovered.md`

---

## How AI Uses This Memory

### Context Loading

When you ask Copilot for help, it can reference:
1. **Persistent memory** (`.github/copilot-instructions.md`) - Always loaded, provides foundational context
2. **Working memory** (`session-notes.md`, `patterns-discovered.md`) - Referenced when relevant
3. **Active notes** (`scratch/working-notes.md`) - You reference explicitly when needed

### Example AI Interactions

**Without memory**:
```
You: "Help me fix this validation error"
Copilot: [Suggests generic solution]
```

**With memory**:
```
You: "Help me fix this validation error. Check patterns-discovered.md for our validation approach."
Copilot: [References your documented pattern]
         "Based on the 'Input Validation Pattern' in patterns-discovered.md, 
         you should validate title as non-empty string before creating todo..."
```

### Pattern Recognition

AI benefits from your documented patterns:
- **Consistency**: Applies your established solutions, not generic ones
- **Context-aware**: Understands project-specific constraints
- **Faster**: Doesn't need to re-analyze the same problems

---

## Workflow: Active Session → Historical Record

### During Active Development

1. **Start session**: Open `scratch/working-notes.md`
2. **Document as you work**:
   - Current task and approach
   - Key findings (bugs, solutions, learnings)
   - Decisions made (why you chose X over Y)
   - Blockers and next steps

### End of Session

1. **Review** `scratch/working-notes.md`
2. **Extract key findings** → Add to `session-notes.md` as a new session entry
3. **Identify reusable patterns** → Add to `patterns-discovered.md`
4. **Clear or archive** `scratch/working-notes.md` for next session

### Why This Separation?

- **Ephemeral notes** (`scratch/`) - Low friction, write freely without worrying about polish
- **Historical record** (`session-notes.md`) - Curated summaries for future reference
- **Patterns** (`patterns-discovered.md`) - Reusable knowledge extracted from experience

---

## Best Practices

### ✅ DO

- **Write concisely**: Bullet points, not essays
- **Update frequently**: Small updates beat large overhauls
- **Use templates**: Follow the structure in each file
- **Reference files**: Link related code files in patterns
- **Be specific**: "Validate non-empty title" > "Validate input"

### ❌ DON'T

- **Don't duplicate**: If it's in copilot-instructions.md, don't repeat here
- **Don't commit scratch**: Keep `scratch/` for active work only
- **Don't over-document**: Capture insights, not every action
- **Don't leave stale notes**: Update or remove outdated patterns

---

## Example Workflow

### Scenario: Implementing DELETE Endpoint

**1. Start Session** (in `scratch/working-notes.md`):
```markdown
## Current Task
Implement DELETE /api/todos/:id endpoint

## Approach
- Parse ID from params
- Find todo by ID
- Return 404 if not found
- Remove from array
- Return 204 on success
```

**2. During Development** (update `scratch/working-notes.md`):
```markdown
## Key Findings
- Array.findIndex returns -1 when not found, not null
- Need to convert string ID to number for comparison
- 204 status means no content, don't send body

## Decisions Made
- Use splice() instead of filter() to modify array in place
- Validate ID format before searching (prevent NaN)
```

**3. End of Session** (add to `session-notes.md`):
```markdown
### Session: DELETE Endpoint Implementation - May 11, 2026
**Accomplished**: Implemented DELETE /api/todos/:id with validation
**Key Findings**: 
- findIndex returns -1 for not found
- Must convert param IDs to numbers
**Outcomes**: All DELETE tests passing
```

**4. Extract Pattern** (add to `patterns-discovered.md`):
```markdown
### Pattern: ID Validation for Route Parameters

**Context**: Express route parameters are always strings
**Problem**: Comparing string "1" with number 1 fails
**Solution**: Always parse and validate ID params
**Example**:
\`\`\`javascript
const id = parseInt(req.params.id, 10);
if (isNaN(id)) {
  return res.status(400).json({ error: 'Invalid ID' });
}
\`\`\`
**Related Files**: packages/backend/src/app.js
```

---

## Getting Started

1. **Read this README** (you're doing it!)
2. **Open** `scratch/working-notes.md` for your next session
3. **Reference** `patterns-discovered.md` when implementing code
4. **Review** `session-notes.md` to recall what you've done

The memory system works best when used consistently. Start small, build the habit, and let it grow organically with your project.

**Remember**: The goal is to capture insights, not create documentation overhead. Write what's useful, skip what's not. 🚀
