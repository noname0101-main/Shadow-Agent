import type { ShadowAgent } from "../agent.js";
import type { AgentEvent, ChatOptions, WorkflowPhase } from "../types.js";
import {
  WORKFLOW_PHASES,
  WORKFLOW_PHASE_LABELS,
  buildExecutePrompt,
  buildVerifyPrompt,
  combineWorkflowOutput,
} from "./phases.js";

export async function runWorkflow(
  agent: ShadowAgent,
  userMessage: string,
  options: ChatOptions,
): Promise<{ sessionId: string; text: string }> {
  const emit = (event: AgentEvent) => options.onEvent?.(event);
  const total = WORKFLOW_PHASES.length;

  emit({
    type: "status",
    level: "info",
    message: "Starting plan → execute → verify workflow",
  });

  const sessionId = await agent.beginWorkflowSession(
    userMessage,
    options.sessionId,
    options.attachments,
  );

  let planText = "";
  let executeText = "";
  let verifyText = "";

  for (let i = 0; i < WORKFLOW_PHASES.length; i++) {
    const phase = WORKFLOW_PHASES[i]!;
    const label = WORKFLOW_PHASE_LABELS[phase];

    emit({
      type: "phase_start",
      phase,
      label,
      index: i + 1,
      total,
    });
    emit({ type: "status", level: "info", message: `${label}…` });

    try {
      if (phase === "plan") {
        planText = await agent.runWorkflowPhase({
          phase: "plan",
          userMessage:
            "Based on my request above, produce your full plan: Objective, Recon, Strategy, numbered Steps, Targets (files), Commands to run, and Win condition.",
          sessionId,
          options,
        });
      } else if (phase === "execute") {
        executeText = await agent.runWorkflowPhase({
          phase: "execute",
          userMessage: buildExecutePrompt(userMessage, planText),
          sessionId,
          options,
          planContext: planText,
        });
      } else {
        verifyText = await agent.runWorkflowPhase({
          phase: "verify",
          userMessage: buildVerifyPrompt(userMessage, planText, executeText),
          sessionId,
          options,
          planContext: planText,
        });
      }

      emit({
        type: "phase_end",
        phase,
        status: "done",
        summary: summarizePhase(phase, planText, executeText, verifyText),
      });
      emit({ type: "status", level: "success", message: `${label} complete` });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      emit({ type: "phase_end", phase, status: "error", summary: message });
      emit({ type: "status", level: "warning", message: `${label} failed: ${message}` });
      throw err;
    }
  }

  const combined = combineWorkflowOutput(planText, executeText, verifyText);
  await agent.finalizeWorkflowSession(sessionId, combined);
  emit({ type: "done", text: combined });
  return { sessionId, text: combined };
}

function summarizePhase(
  phase: WorkflowPhase,
  planText: string,
  executeText: string,
  verifyText: string,
): string {
  const text =
    phase === "plan"
      ? planText
      : phase === "execute"
        ? executeText
        : verifyText;
  const trimmed = text.trim();
  if (trimmed.length <= 160) return trimmed;
  return `${trimmed.slice(0, 157)}…`;
}
