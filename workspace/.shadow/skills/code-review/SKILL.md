---
name: code-review
description: Structured code review with security and quality checks
---

# Code Review Skill

When reviewing code, follow this process:

1. **Understand intent** — Read the changed files and summarize what the code does.
2. **Correctness** — Look for logic bugs, edge cases, and error handling gaps.
3. **Security** — Check for injection, path traversal, secrets in code, and unsafe shell usage.
4. **Quality** — Naming, duplication, and whether changes match project conventions.
5. **Tests** — Note missing test coverage for critical paths.

Output a concise review with:
- Summary (1–2 sentences)
- Issues grouped by severity: Critical / Warning / Suggestion
- Specific file/line references when possible
