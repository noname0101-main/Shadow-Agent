export type AgentMode = "agent" | "plan" | "ask" | "workflow";

export interface ModeOption {
  id: AgentMode;
  label: string;
  description: string;
  placeholder: string;
}

export const AGENT_MODE_OPTIONS: ModeOption[] = [
  {
    id: "agent",
    label: "Agent",
    description: "Write code, run tests, debug, and ship",
    placeholder: "Message Shadow Agent… (@ for context)",
  },
  {
    id: "workflow",
    label: "Workflow",
    description: "Plan → build → test automatically with live status",
    placeholder: "Describe what to build — Shadow plans, executes, verifies…",
  },
  {
    id: "plan",
    label: "Plan",
    description: "Research and create a step-by-step plan",
    placeholder: "Describe what you want to build — I'll plan it…",
  },
  {
    id: "ask",
    label: "Ask",
    description: "Ask questions — no code changes",
    placeholder: "Ask about code, concepts, or architecture…",
  },
];

export const DEFAULT_MODE: AgentMode = "agent";

export function getModeOption(mode: AgentMode): ModeOption {
  return AGENT_MODE_OPTIONS.find((m) => m.id === mode) ?? AGENT_MODE_OPTIONS[0]!;
}
