import type { ThinkingLevel, RoutingMode } from "./model-router/types.js";
import type { AgentMode } from "./agent-mode.js";

export type WorkflowPhase = "plan" | "execute" | "verify";

export type PhaseStatus = "running" | "done" | "error";

export type StatusLevel = "info" | "success" | "warning";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface Session {
  id: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface FileAttachment {
  path: string;
  name: string;
}

export type AgentEvent =
  | { type: "text"; delta: string }
  | { type: "reasoning"; delta: string }
  | { type: "tool_start"; id: string; name: string; args: unknown }
  | { type: "tool_end"; id: string; name: string; result: unknown }
  | {
      type: "phase_start";
      phase: WorkflowPhase;
      label: string;
      index: number;
      total: number;
    }
  | {
      type: "phase_end";
      phase: WorkflowPhase;
      status: PhaseStatus;
      summary?: string;
    }
  | {
      type: "subagent_start";
      id: string;
      label: string;
      task: string;
    }
  | {
      type: "subagent_end";
      id: string;
      status: PhaseStatus;
      summary: string;
    }
  | { type: "status"; message: string; level?: StatusLevel }
  | { type: "step"; step: number; maxSteps: number; label?: string }
  | {
      type: "routing";
      model: string;
      thinkingLevel: ThinkingLevel;
      rationale: string;
      taskType: string;
      complexity: string;
    }
  | { type: "fallback"; fromModel: string; toModel: string; reason: string }
  | {
      type: "context_usage";
      totalTokens: number;
      baselineTokens: number;
      maxTokens: number;
      percentFull: number;
      model: string;
      modelName: string;
      routingMode: RoutingMode;
      maxContextMode: boolean;
      segments: Array<{
        id: string;
        label: string;
        tokens: number;
        color: string;
      }>;
    }
  | { type: "done"; text: string }
  | { type: "error"; message: string };

export interface ChatOptions {
  sessionId?: string;
  /** Manual model override. Omit with routingMode "auto" for dynamic routing. */
  model?: string;
  /** Manual thinking level. Omit for automatic recommendation. */
  thinkingLevel?: ThinkingLevel;
  /** `auto` picks model per request; `manual` uses model/thinking overrides. */
  routingMode?: RoutingMode;
  /** Prefer 1M-context models when beneficial. */
  maxContextMode?: boolean;
  /** Interaction mode: agent (full coding), plan (read-only planning), ask (Q&A). */
  mode?: AgentMode;
  attachments?: FileAttachment[];
  /** MCP server ids to connect for this request. */
  enabledMcpServers?: string[];
  /** Skill ids to inject into the system prompt. */
  enabledSkills?: string[];
  onEvent?: (event: AgentEvent) => void;
}

export interface ShadowAgentConfig {
  apiKey: string;
  model: string;
  workspaceRoot: string;
  maxSteps: number;
  sessionsDir?: string;
}

export type { ThinkingLevel, RoutingMode } from "./model-router/types.js";
export type { AgentMode } from "./agent-mode.js";
