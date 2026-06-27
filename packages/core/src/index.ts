export { ShadowAgent, loadConfig, SHADOW_AGENT_SYSTEM_PROMPT } from "./agent.js";

export type { Config } from "./config.js";

export type {

  AgentEvent,

  ChatOptions,

  ChatMessage,

  Session,

  ThinkingLevel,

  RoutingMode,

  AgentMode,

} from "./types.js";

export {

  ModelRouter,

  classifyTask,

  recommendThinkingLevel,

  toReasoningConfig,

  MODEL_CATALOG,

  DEFAULT_MODEL_ID,

} from "./model-router/index.js";

export type {

  RoutingDecision,

  RoutingRequest,

  TaskType,

  Complexity,

  BuildingType,

} from "./model-router/index.js";

export { classifyApiError, executeWithRetry } from "./execution/index.js";
export {
  AGENT_MODES,
  DEFAULT_AGENT_MODE,
  isValidAgentMode,
} from "./agent-mode.js";
export {
  buildContextUsage,
  estimateTokens,
  formatTokenCount,
  formatMaxTokens,
  CONTEXT_SEGMENT_COLORS,
} from "./context-usage.js";
export type {
  ContextUsageSnapshot,
  ContextSegment,
  ContextSegmentId,
  BuildContextUsageOptions,
} from "./context-usage.js";
export {
  discoverSkills,
  formatSkillsForPrompt,
} from "./skills/index.js";
export type { SkillDefinition } from "./skills/index.js";
export {
  MCP_SERVER_CATALOG,
  MCP_CATALOG_CATEGORIES,
} from "@shadow-agent/mcp";
export {
  getIntegrationsSnapshot,
  loadIntegrationsPreferences,
  saveIntegrationsPreferences,
  updateIntegrationsPreferences,
  installMcpCatalog,
  resolveMcpSearchRoots,
  resolveSkillSearchPaths,
  DEFAULT_INTEGRATIONS_PREFERENCES,
} from "./integrations/index.js";
export type {
  IntegrationsSnapshot,
  IntegrationsPreferences,
} from "./integrations/index.js";

