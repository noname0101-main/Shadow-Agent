import { estimateToolDefinitionsChars, type ToolsConfig } from "@shadow-agent/tools";
import {
  AGENT_MODE_PROMPTS,
  DEFAULT_AGENT_MODE,
  PLAN_MODE_TOOL_NAMES,
  type AgentMode,
} from "./agent-mode.js";
import { getModelProfile } from "./model-router/catalog.js";
import { buildWorkspaceContext } from "./workspace-context.js";

/** A single segment of the context window breakdown. */
export interface ContextSegment {
  id: ContextSegmentId;
  label: string;
  tokens: number;
  /** CSS color for UI bars. */
  color: string;
}

export type ContextSegmentId =
  | "system_prompt"
  | "tool_definitions"
  | "workspace_context"
  | "conversation"
  | "pending_input";

/** Full context usage snapshot for web/CLI display. */
export interface ContextUsageSnapshot {
  segments: ContextSegment[];
  totalTokens: number;
  /** Fixed overhead before any conversation (system + tools + workspace). */
  baselineTokens: number;
  maxTokens: number;
  percentFull: number;
  /** OpenRouter model id used for context window sizing. */
  model: string;
  /** Human-readable model name. */
  modelName: string;
  routingMode: "auto" | "manual";
  maxContextMode: boolean;
}

export const CONTEXT_SEGMENT_COLORS: Record<ContextSegmentId, string> = {
  system_prompt: "#737373",
  tool_definitions: "#8b5cf6",
  workspace_context: "#22c55e",
  conversation: "#2563eb",
  pending_input: "#ec4899",
};

/** Rough token estimate from text (≈4 chars per token for English/code). */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.max(1, Math.ceil(text.length / 4));
}

/** Format token count for display (e.g. 85300 → "~85.3K"). */
export function formatTokenCount(tokens: number): string {
  if (tokens >= 1_000_000) {
    return `~${(tokens / 1_000_000).toFixed(1)}M`;
  }
  if (tokens >= 10_000) {
    return `~${(tokens / 1000).toFixed(1)}K`;
  }
  if (tokens >= 1000) {
    return `~${(tokens / 1000).toFixed(1)}K`;
  }
  return String(tokens);
}

/** Format max tokens label (e.g. 200000 → "200K"). */
export function formatMaxTokens(maxTokens: number): string {
  if (maxTokens >= 1_000_000) return `${maxTokens / 1_000_000}M`;
  if (maxTokens >= 1000) return `${maxTokens / 1000}K`;
  return String(maxTokens);
}

export interface BuildContextUsageOptions {
  workspaceRoot: string;
  toolsConfig: ToolsConfig;
  model: string;
  modelName?: string;
  mode?: AgentMode;
  maxContextMode?: boolean;
  routingMode?: "auto" | "manual";
  messages?: Array<{ role: string; content: string }>;
  pendingMessage?: string;
}

/**
 * Build a context window usage snapshot for the current agent state.
 */
export async function buildContextUsage(
  options: BuildContextUsageOptions,
): Promise<ContextUsageSnapshot> {
  const mode = options.mode ?? DEFAULT_AGENT_MODE;
  const workspaceText = await buildWorkspaceContext(options.workspaceRoot);
  const toolChars =
    mode === "ask"
      ? 0
      : estimateToolDefinitionsChars(
          options.toolsConfig,
          mode === "plan" ? PLAN_MODE_TOOL_NAMES : undefined,
        );

  const systemPromptText = AGENT_MODE_PROMPTS[mode];

  const conversationText = (options.messages ?? [])
    .map((m) => m.content)
    .join("\n");
  const conversationOverhead = (options.messages?.length ?? 0) * 8;

  const segments: ContextSegment[] = [
    {
      id: "system_prompt",
      label: "System prompt",
      tokens: estimateTokens(systemPromptText),
      color: CONTEXT_SEGMENT_COLORS.system_prompt,
    },
    {
      id: "tool_definitions",
      label: "Tool definitions",
      tokens: Math.ceil(toolChars / 4),
      color: CONTEXT_SEGMENT_COLORS.tool_definitions,
    },
    {
      id: "workspace_context",
      label: "Workspace context",
      tokens: estimateTokens(workspaceText) + 20,
      color: CONTEXT_SEGMENT_COLORS.workspace_context,
    },
    {
      id: "conversation",
      label: "Conversation",
      tokens: estimateTokens(conversationText) + conversationOverhead,
      color: CONTEXT_SEGMENT_COLORS.conversation,
    },
  ];

  if (options.pendingMessage?.trim()) {
    segments.push({
      id: "pending_input",
      label: "Pending input",
      tokens: estimateTokens(options.pendingMessage),
      color: CONTEXT_SEGMENT_COLORS.pending_input,
    });
  }

  const baselineSegments = segments.filter(
    (s) =>
      s.id === "system_prompt" ||
      s.id === "tool_definitions" ||
      s.id === "workspace_context",
  );
  const baselineTokens = baselineSegments.reduce((sum, s) => sum + s.tokens, 0);

  const totalTokens = segments.reduce((sum, s) => sum + s.tokens, 0);
  const maxTokens = resolveMaxContextTokens(options.model, options.maxContextMode);
  const percentFull = Math.min(100, Math.round((totalTokens / maxTokens) * 100));
  const profile = getModelProfile(options.model);

  return {
    segments: segments.filter(
      (s) => s.tokens > 0 || s.id === "conversation",
    ),
    totalTokens,
    baselineTokens,
    maxTokens,
    percentFull,
    model: options.model,
    modelName: options.modelName ?? profile?.name ?? options.model,
    routingMode: options.routingMode ?? "manual",
    maxContextMode: options.maxContextMode ?? false,
  };
}

function resolveMaxContextTokens(model: string, maxContextMode?: boolean): number {
  if (maxContextMode) return 1_000_000;
  return getModelProfile(model)?.maxContextTokens ?? 200_000;
}
