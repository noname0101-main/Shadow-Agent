import type { WorkflowPhase } from "../types.js";

export const WORKFLOW_PHASES: readonly WorkflowPhase[] = [
  "plan",
  "execute",
  "verify",
] as const;

export const WORKFLOW_PHASE_LABELS: Record<WorkflowPhase, string> = {
  plan: "Plan",
  execute: "Execute",
  verify: "Verify & test",
};

export function buildExecutePrompt(
  userMessage: string,
  planText: string,
): string {
  return `## Original request
${userMessage}

## Approved plan (Phase 1)
${planText}

---
Execute this plan now. Create and modify files, run commands, use subagents via spawn_subagent for parallel work when helpful. Ship working code — no placeholders.`;
}

export function buildVerifyPrompt(
  userMessage: string,
  planText: string,
  executeText: string,
): string {
  return `## Original request
${userMessage}

## Plan
${planText}

## What was built (Phase 2)
${executeText}

---
**Verify phase:** Run builds, tests, linters, and smoke checks. Fix any failures you can. Report:
1. **Tests** — pass/fail with command output summary
2. **Build** — pass/fail
3. **Issues found** — list or "none"
4. **Ready to ship?** — yes/no with reason`;
}

export function combineWorkflowOutput(
  planText: string,
  executeText: string,
  verifyText: string,
): string {
  return `# Workflow complete

## Phase 1 — Plan
${planText}

---

## Phase 2 — Execute
${executeText}

---

## Phase 3 — Verify & test
${verifyText}`;
}
