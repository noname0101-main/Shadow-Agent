import type { ReasoningConfig } from "@openrouter/sdk/models";
import type { Complexity, TaskType, ThinkingLevel } from "./types.js";

/** Maps Shadow Agent thinking levels to OpenRouter reasoning effort. */
const EFFORT_BY_LEVEL: Record<
  ThinkingLevel,
  NonNullable<ReasoningConfig["effort"]>
> = {
  low: "low",
  medium: "medium",
  high: "high",
  very_high: "xhigh",
};

/** Recommended max reasoning tokens per thinking level. */
const MAX_TOKENS_BY_LEVEL: Record<ThinkingLevel, number> = {
  low: 4_000,
  medium: 8_000,
  high: 16_000,
  very_high: 32_000,
};

/**
 * Recommend a thinking level from task metadata.
 */
export function recommendThinkingLevel(
  taskType: TaskType,
  complexity: Complexity,
): ThinkingLevel {
  if (complexity === "low") {
    return taskType === "debugging" ? "medium" : "low";
  }

  if (complexity === "medium") {
    if (taskType === "planning" || taskType === "debugging") return "high";
    return "medium";
  }

  if (complexity === "high") {
    if (taskType === "research" || taskType === "planning") return "very_high";
    return "high";
  }

  // very_high complexity
  if (taskType === "creative" || taskType === "planning") return "very_high";
  return "high";
}

/**
 * Convert a Shadow Agent thinking level to OpenRouter reasoning config.
 */
export function toReasoningConfig(level: ThinkingLevel): ReasoningConfig {
  return {
    enabled: true,
    effort: EFFORT_BY_LEVEL[level],
    maxTokens: MAX_TOKENS_BY_LEVEL[level],
    summary: level === "very_high" || level === "high" ? "auto" : undefined,
  };
}
