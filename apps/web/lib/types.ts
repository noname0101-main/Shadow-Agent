export interface FileAttachment {

  path: string;

  name: string;

  size?: number;

}

export type WorkflowPhase = "plan" | "execute" | "verify";

export type PhaseStatus = "running" | "done" | "error";

export type StatusLevel = "info" | "success" | "warning";

export interface PhaseState {
  phase: WorkflowPhase;
  label: string;
  status: PhaseStatus | "pending";
  summary?: string;
}

export interface SubagentRun {
  id: string;
  label: string;
  task: string;
  status: PhaseStatus | "running";
  summary?: string;
}

export interface ChatMessage {

  id: string;

  role: "user" | "assistant";

  content: string;

  attachments?: FileAttachment[];

  toolCalls?: ToolCall[];

  routingInfo?: RoutingInfo;

  reasoning?: string;

  phases?: PhaseState[];

  subagents?: SubagentRun[];

  statusMessages?: Array<{ message: string; level?: StatusLevel }>;

  currentStep?: { step: number; maxSteps: number; label?: string };

}



export interface ToolCall {

  id?: string;

  name: string;

  status: "running" | "done" | "error";

  args?: unknown;

  result?: unknown;

}



export interface RoutingInfo {

  model: string;

  thinkingLevel: string;

  rationale: string;

}



export interface StreamEvent {

  type:

    | "text"

    | "reasoning"

    | "tool_start"

    | "tool_end"

    | "routing"

    | "fallback"

    | "context_usage"

    | "done"

    | "error"

    | "session"

    | "phase_start"

    | "phase_end"

    | "subagent_start"

    | "subagent_end"

    | "status"

    | "step";

  delta?: string;

  id?: string;

  name?: string;

  args?: unknown;

  result?: unknown;

  text?: string;

  message?: string;

  sessionId?: string;

  model?: string;

  thinkingLevel?: string;

  rationale?: string;

  taskType?: string;

  complexity?: string;

  fromModel?: string;

  toModel?: string;

  reason?: string;

  totalTokens?: number;

  baselineTokens?: number;

  maxTokens?: number;

  percentFull?: number;

  modelName?: string;

  routingMode?: "auto" | "manual";

  maxContextMode?: boolean;

  segments?: Array<{

    id: string;

    label: string;

    tokens: number;

    color: string;

  }>;

  phase?: WorkflowPhase;

  label?: string;

  index?: number;

  total?: number;

  status?: PhaseStatus;

  summary?: string;

  task?: string;

  level?: StatusLevel;

  step?: number;

  maxSteps?: number;

}



export interface PendingAttachment {

  id: string;

  file: File;

  uploading: boolean;

  uploaded?: FileAttachment;

  error?: string;

}



export type ThinkingLevel = "low" | "medium" | "high" | "very_high";

export type RoutingMode = "auto" | "manual";


