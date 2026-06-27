import type {
  BuildingType,
  Complexity,
  TaskClassification,
  TaskType,
} from "./types.js";

const TASK_PATTERNS: Array<{ type: TaskType; patterns: RegExp[] }> = [
  {
    type: "game_development",
    patterns: [
      /\b(game|phaser|pixi|canvas|godot|unity|unreal|html5\s*game|platformer|rpg)\b/i,
    ],
  },
  {
    type: "debugging",
    patterns: [
      /\b(fix|debug|bug|error|crash|broken|fails?|doesn'?t work|stack trace|exception)\b/i,
    ],
  },
  {
    type: "planning",
    patterns: [
      /\b(plan|architecture|architect|design system|roadmap|strategy|how should we|break down)\b/i,
    ],
  },
  {
    type: "research",
    patterns: [
      /\b(research|explain|what is|compare|document|investigate|summarize|analyze codebase)\b/i,
    ],
  },
  {
    type: "creative",
    patterns: [
      /\b(creative|story|narrative|logo|brand|ui design|mockup|visual design)\b/i,
    ],
  },
  {
    type: "code_generation",
    patterns: [
      /\b(build|create|implement|add|write|scaffold|generate|make me|develop)\b/i,
    ],
  },
];

const BUILDING_PATTERNS: Array<{ type: BuildingType; patterns: RegExp[] }> = [
  { type: "webshop", patterns: [/\b(webshop|e-?commerce|shop|storefront|checkout|cart)\b/i] },
  { type: "html5_game", patterns: [/\b(html5\s*game|browser game|canvas game|phaser)\b/i] },
  { type: "api", patterns: [/\b(api|rest|graphql|backend|fastapi|express|endpoint)\b/i] },
  { type: "react_app", patterns: [/\b(react|next\.?js|vite|frontend|spa)\b/i] },
  {
    type: "fullstack_app",
    patterns: [/\b(full-?stack|fullstack|monorepo|saas|dashboard)\b/i],
  },
  { type: "cli_tool", patterns: [/\b(cli|command[- ]line|terminal tool)\b/i] },
  { type: "library", patterns: [/\b(library|package|npm package|sdk)\b/i] },
  { type: "script", patterns: [/\b(script|automation|one-?off|utility)\b/i] },
];

const COMPLEXITY_VERY_HIGH = [
  /\b(entire|whole|full|complete|from scratch|migrate|refactor all|rewrite)\b/i,
  /\b(multi-?tenant|authentication|auth system|microservices)\b/i,
];
const COMPLEXITY_HIGH = [
  /\b(multiple files|database|postgres|mongodb|integration|workflow)\b/i,
  /\b(complex|advanced|production|enterprise)\b/i,
];
const COMPLEXITY_LOW = [
  /\b(quick|simple|small|tiny|minor|typo|one line|single file)\b/i,
];

const MAX_CONTEXT_SIGNALS = [
  /\b(large codebase|entire repo|whole project|all files|1m|million token)\b/i,
  /\b(analyze workspace|codebase review|audit codebase)\b/i,
];

/**
 * Heuristic classifier for task type, complexity, and building type.
 * Uses keyword/pattern matching — fast and deterministic for routing.
 */
export function classifyTask(
  message: string,
  options: { historyLength?: number; hasAttachments?: boolean } = {},
): TaskClassification {
  const text = message.trim();
  const lower = text.toLowerCase();

  let taskType: TaskType = "code_generation";
  for (const { type, patterns } of TASK_PATTERNS) {
    if (patterns.some((p) => p.test(text))) {
      taskType = type;
      break;
    }
  }

  let buildingType: BuildingType = "general";
  for (const { type, patterns } of BUILDING_PATTERNS) {
    if (patterns.some((p) => p.test(text))) {
      buildingType = type;
      break;
    }
  }

  if (taskType === "game_development") {
    buildingType = "html5_game";
  }

  let complexity: Complexity = "medium";
  if (COMPLEXITY_VERY_HIGH.some((p) => p.test(text)) || text.length > 800) {
    complexity = "very_high";
  } else if (COMPLEXITY_HIGH.some((p) => p.test(text)) || (options.historyLength ?? 0) > 6) {
    complexity = "high";
  } else if (COMPLEXITY_LOW.some((p) => p.test(text)) || text.length < 80) {
    complexity = "low";
  }

  const prefersMaxContext =
    MAX_CONTEXT_SIGNALS.some((p) => p.test(text)) ||
    taskType === "research" ||
    (options.hasAttachments ?? false) ||
    lower.includes("@codebase");

  // Shadow Agent always runs with tools in agent mode.
  const toolsNeeded = true;

  return {
    taskType,
    complexity,
    buildingType,
    toolsNeeded,
    prefersMaxContext,
  };
}
