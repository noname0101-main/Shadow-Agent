/**
 * Task categories used for intelligent model routing.
 */
export type TaskType =
  | "planning"
  | "code_generation"
  | "debugging"
  | "research"
  | "creative"
  | "game_development";

/**
 * Estimated task complexity derived from the user message and context.
 */
export type Complexity = "low" | "medium" | "high" | "very_high";

/**
 * Shadow Agent thinking levels exposed to users and the router.
 * Maps to OpenRouter `reasoning.effort` values.
 */
export type ThinkingLevel = "low" | "medium" | "high" | "very_high";

/**
 * Detected project or deliverable type when the user describes what to build.
 */
export type BuildingType =
  | "webshop"
  | "html5_game"
  | "api"
  | "react_app"
  | "fullstack_app"
  | "cli_tool"
  | "library"
  | "script"
  | "general";

export type RoutingMode = "auto" | "manual";

/**
 * Result of heuristic task classification from a user message.
 */
export interface TaskClassification {
  taskType: TaskType;
  complexity: Complexity;
  buildingType: BuildingType;
  toolsNeeded: boolean;
  prefersMaxContext: boolean;
}

/**
 * Input for {@link ModelRouter.route}.
 */
export interface RoutingRequest {
  /** The user's message for this turn. */
  message: string;
  /** Prior conversation turns (optional, improves classification). */
  historyLength?: number;
  /** Whether file attachments were included. */
  hasAttachments?: boolean;
  /** Force max-context models when beneficial. */
  maxContextMode?: boolean;
  /** Manual model override — skips automatic model selection. */
  modelOverride?: string;
  /** Manual thinking level override. */
  thinkingLevelOverride?: ThinkingLevel;
  /** `manual` uses overrides; `auto` lets the router decide. */
  routingMode?: RoutingMode;
  /** Default model from config when manual mode has no override. */
  defaultModel?: string;
  /** Override task classification (e.g. from agent mode). */
  forcedTaskType?: TaskType;
}

/**
 * Output of {@link ModelRouter.route} — model + reasoning + metadata.
 */
export interface RoutingDecision {
  model: string;
  thinkingLevel: ThinkingLevel;
  taskType: TaskType;
  complexity: Complexity;
  buildingType: BuildingType;
  maxContextMode: boolean;
  toolsNeeded: boolean;
  fallbackModels: string[];
  /** Human-readable explanation for UI/debugging. */
  rationale: string;
}
