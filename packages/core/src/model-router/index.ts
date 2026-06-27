import {
  DEFAULT_MODEL_ID,
  getFallbackChain,
  getModelProfile,
  MODEL_CATALOG,
  scoreModel,
} from "./catalog.js";
import { classifyTask } from "./classifier.js";
import { recommendThinkingLevel } from "./reasoning.js";
import type {
  BuildingType,
  Complexity,
  RoutingDecision,
  RoutingRequest,
  TaskType,
  ThinkingLevel,
} from "./types.js";

/**
 * Selects the best OpenRouter model and thinking level for a coding agent request.
 *
 * @example
 * ```ts
 * const router = new ModelRouter();
 * const decision = router.route({
 *   message: "Debug the auth flow in my React app",
 *   routingMode: "auto",
 * });
 * // decision.model → "anthropic/claude-opus-4.8"
 * // decision.thinkingLevel → "high"
 * ```
 */
export class ModelRouter {
  /**
   * Produce a routing decision for the given request.
   * Respects manual overrides when `routingMode` is `"manual"`.
   */
  route(request: RoutingRequest): RoutingDecision {
    const classification = classifyTask(request.message, {
      historyLength: request.historyLength,
      hasAttachments: request.hasAttachments,
    });

    if (request.forcedTaskType) {
      classification.taskType = request.forcedTaskType;
    }

    const maxContextMode =
      request.maxContextMode === true ||
      (request.maxContextMode !== false && classification.prefersMaxContext);

    const routingMode = request.routingMode ?? "auto";
    const isManual = routingMode === "manual";

    let model: string;
    let thinkingLevel: ThinkingLevel;
    let rationale: string;

    if (isManual && request.modelOverride) {
      model = request.modelOverride;
      thinkingLevel =
        request.thinkingLevelOverride ??
        recommendThinkingLevel(classification.taskType, classification.complexity);
      rationale = `Manual model override: ${getModelProfile(model)?.name ?? model}`;
    } else if (!isManual) {
      const picked = this.selectModel(
        classification.taskType,
        classification.complexity,
        classification.buildingType,
        maxContextMode,
      );
      model = picked.model;
      thinkingLevel =
        request.thinkingLevelOverride ??
        picked.thinkingLevel;
      rationale = picked.rationale;
    } else {
      model = request.modelOverride ?? request.defaultModel ?? DEFAULT_MODEL_ID;
      thinkingLevel =
        request.thinkingLevelOverride ??
        recommendThinkingLevel(classification.taskType, classification.complexity);
      rationale = `Default model: ${getModelProfile(model)?.name ?? model}`;
    }

    if (request.thinkingLevelOverride) {
      rationale += ` · Thinking: ${request.thinkingLevelOverride} (override)`;
    } else {
      rationale += ` · Thinking: ${thinkingLevel}`;
    }

    if (maxContextMode) {
      rationale += " · Max context mode";
    }

    return {
      model,
      thinkingLevel,
      taskType: classification.taskType,
      complexity: classification.complexity,
      buildingType: classification.buildingType,
      maxContextMode,
      toolsNeeded: classification.toolsNeeded,
      fallbackModels: getFallbackChain(model),
      rationale,
    };
  }

  /** Expose classification without selecting a model (for tests/UI). */
  classify(message: string, options?: { historyLength?: number; hasAttachments?: boolean }) {
    return classifyTask(message, options);
  }

  private selectModel(
    taskType: TaskType,
    complexity: Complexity,
    buildingType: BuildingType,
    maxContextMode: boolean,
  ): { model: string; thinkingLevel: ThinkingLevel; rationale: string } {
    const thinkingLevel = recommendThinkingLevel(taskType, complexity);

    const candidates = MODEL_CATALOG.filter((m) => m.supportsTools);

    let pool = candidates;
    if (maxContextMode) {
      const maxCtx = candidates.filter((m) => m.maxContextSpecialist);
      if (maxCtx.length > 0) pool = maxCtx;
    }

    // Task-specific primary picks for common cases
    const primary = this.taskPrimaryPick(taskType, complexity, buildingType, maxContextMode);
    if (primary && getModelProfile(primary)?.supportsTools) {
      const name = getModelProfile(primary)!.name;
      return {
        model: primary,
        thinkingLevel,
        rationale: `${name} — best for ${taskType.replace("_", " ")} (${complexity} complexity)`,
      };
    }

    const scored = pool
      .map((profile) => ({
        profile,
        score: scoreModel(profile, taskType, complexity, maxContextMode),
      }))
      .sort((a, b) => b.score - a.score);

    const best = scored[0]?.profile ?? candidates[0]!;
    return {
      model: best.id,
      thinkingLevel,
      rationale: `${best.name} — scored best for ${taskType.replace("_", " ")} (${complexity})`,
    };
  }

  private taskPrimaryPick(
    taskType: TaskType,
    complexity: Complexity,
    buildingType: BuildingType,
    maxContextMode: boolean,
  ): string | undefined {
    if (maxContextMode) {
      return complexity === "low"
        ? "google/gemini-2.5-flash"
        : "google/gemini-3.1-pro-preview";
    }

    if (complexity === "low") {
      return "qwen/qwen3-coder-flash";
    }

    switch (taskType) {
      case "code_generation":
        if (buildingType === "api" || buildingType === "react_app") {
          return complexity === "very_high"
            ? "anthropic/claude-opus-4.8"
            : complexity === "high"
              ? "deepseek/deepseek-v4-pro"
              : "deepseek/deepseek-v4-flash";
        }
        return complexity === "very_high"
          ? "anthropic/claude-opus-4.8"
          : complexity === "high"
            ? "moonshotai/kimi-k2"
            : "qwen/qwen3-coder";

      case "debugging":
        return complexity === "very_high" || complexity === "high"
          ? "anthropic/claude-opus-4.8"
          : "deepseek/deepseek-v4-pro";

      case "planning":
        return "openai/gpt-5.4";

      case "research":
        return "google/gemini-3.1-pro-preview";

      case "creative":
        return "anthropic/claude-opus-4.8";

      case "game_development":
        return complexity === "medium"
          ? "anthropic/claude-sonnet-4.6"
          : "anthropic/claude-opus-4.8";

      default: {
        const _exhaustive: never = taskType;
        void _exhaustive;
        return DEFAULT_MODEL_ID;
      }
    }
  }
}

export { classifyTask } from "./classifier.js";
export {
  DEFAULT_MODEL_ID,
  getFallbackChain,
  getModelProfile,
  MODEL_CATALOG,
} from "./catalog.js";
export { recommendThinkingLevel, toReasoningConfig } from "./reasoning.js";
export type {
  BuildingType,
  Complexity,
  RoutingDecision,
  RoutingRequest,
  RoutingMode,
  TaskClassification,
  TaskType,
  ThinkingLevel,
} from "./types.js";
