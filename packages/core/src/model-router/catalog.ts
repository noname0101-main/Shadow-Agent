import type { Complexity, TaskType } from "./types.js";

/** OpenRouter model id and routing metadata. */
export interface ModelProfile {
  id: string;
  name: string;
  /** Approximate context window in tokens. */
  maxContextTokens: number;
  supportsTools: boolean;
  supportsReasoning: boolean;
  /** Relative speed tier (higher = faster). */
  speedTier: 1 | 2 | 3 | 4 | 5;
  /** Relative capability tier (higher = more capable). */
  capabilityTier: 1 | 2 | 3 | 4 | 5;
  /** Task types this model excels at. */
  strengths: TaskType[];
  /** Preferred for large-context workloads. */
  maxContextSpecialist?: boolean;
}

/**
 * Canonical model catalog for routing decisions.
 * Keep in sync with apps/web/lib/models.ts for UI display.
 */
export const MODEL_CATALOG: readonly ModelProfile[] = [
  {
    id: "anthropic/claude-opus-4.8",
    name: "Claude Opus 4.8",
    maxContextTokens: 200_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 2,
    capabilityTier: 5,
    strengths: ["planning", "debugging", "code_generation", "creative"],
  },
  {
    id: "anthropic/claude-opus-4.8-fast",
    name: "Claude Opus 4.8 Fast",
    maxContextTokens: 200_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 4,
    capabilityTier: 5,
    strengths: ["code_generation", "debugging"],
  },
  {
    id: "anthropic/claude-sonnet-4.6",
    name: "Claude Sonnet 4.6",
    maxContextTokens: 200_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 4,
    capabilityTier: 4,
    strengths: ["code_generation", "debugging", "planning"],
  },
  {
    id: "openai/gpt-5.4",
    name: "GPT-5.4",
    maxContextTokens: 256_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 3,
    capabilityTier: 5,
    strengths: ["planning", "research", "debugging", "creative"],
  },
  {
    id: "openai/gpt-5.3-codex",
    name: "GPT-5.3 Codex",
    maxContextTokens: 256_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 4,
    capabilityTier: 4,
    strengths: ["code_generation", "debugging"],
  },
  {
    id: "openai/gpt-5.4-mini",
    name: "GPT-5.4 Mini",
    maxContextTokens: 128_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 5,
    capabilityTier: 3,
    strengths: ["code_generation"],
  },
  {
    id: "google/gemini-3.1-pro-preview",
    name: "Gemini 3.1 Pro",
    maxContextTokens: 1_000_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 3,
    capabilityTier: 4,
    strengths: ["research", "planning", "code_generation"],
    maxContextSpecialist: true,
  },
  {
    id: "google/gemini-3-flash-preview",
    name: "Gemini 3 Flash",
    maxContextTokens: 1_000_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 5,
    capabilityTier: 3,
    strengths: ["code_generation", "research"],
    maxContextSpecialist: true,
  },
  {
    id: "deepseek/deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    maxContextTokens: 1_000_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 3,
    capabilityTier: 5,
    strengths: ["code_generation", "debugging", "planning", "research"],
    maxContextSpecialist: true,
  },
  {
    id: "deepseek/deepseek-v4-flash",
    name: "DeepSeek V4 Flash",
    maxContextTokens: 1_000_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 5,
    capabilityTier: 4,
    strengths: ["code_generation", "debugging"],
    maxContextSpecialist: true,
  },
  {
    id: "deepseek/deepseek-v3.2",
    name: "DeepSeek V3.2",
    maxContextTokens: 128_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 4,
    capabilityTier: 4,
    strengths: ["code_generation", "debugging", "research"],
  },
  {
    id: "qwen/qwen3-coder",
    name: "Qwen3 Coder",
    maxContextTokens: 262_144,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 4,
    capabilityTier: 4,
    strengths: ["code_generation", "debugging", "planning"],
  },
  {
    id: "qwen/qwen3-coder-flash",
    name: "Qwen3 Coder Flash",
    maxContextTokens: 128_000,
    supportsTools: true,
    supportsReasoning: false,
    speedTier: 5,
    capabilityTier: 3,
    strengths: ["code_generation"],
  },
  {
    id: "moonshotai/kimi-k2",
    name: "Kimi K2",
    maxContextTokens: 128_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 3,
    capabilityTier: 4,
    strengths: ["code_generation", "debugging", "planning"],
  },
  {
    id: "mistralai/devstral-small",
    name: "Devstral Small",
    maxContextTokens: 128_000,
    supportsTools: true,
    supportsReasoning: false,
    speedTier: 4,
    capabilityTier: 3,
    strengths: ["code_generation", "debugging"],
  },
  {
    id: "x-ai/grok-code-fast-1",
    name: "Grok Code Fast",
    maxContextTokens: 256_000,
    supportsTools: true,
    supportsReasoning: false,
    speedTier: 5,
    capabilityTier: 3,
    strengths: ["code_generation"],
  },
  {
    id: "google/gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    maxContextTokens: 1_000_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 5,
    capabilityTier: 3,
    strengths: ["code_generation", "research"],
    maxContextSpecialist: true,
  },
  {
    id: "meta-llama/llama-3.3-70b-instruct",
    name: "Llama 3.3 70B",
    maxContextTokens: 128_000,
    supportsTools: true,
    supportsReasoning: false,
    speedTier: 4,
    capabilityTier: 2,
    strengths: ["code_generation"],
  },
  {
    id: "anthropic/claude-haiku-4.5",
    name: "Claude Haiku 4.5",
    maxContextTokens: 200_000,
    supportsTools: true,
    supportsReasoning: true,
    speedTier: 5,
    capabilityTier: 2,
    strengths: ["code_generation"],
  },
] as const;

export const DEFAULT_MODEL_ID = MODEL_CATALOG[0]!.id;

const catalogById = new Map(MODEL_CATALOG.map((m) => [m.id, m]));

/** Look up a model profile by OpenRouter id. */
export function getModelProfile(modelId: string): ModelProfile | undefined {
  return catalogById.get(modelId);
}

/** Models ordered for fallback when the primary choice fails. */
export function getFallbackChain(primaryId: string): string[] {
  const primary = getModelProfile(primaryId);
  if (!primary) {
    return MODEL_CATALOG.filter((m) => m.id !== primaryId).map((m) => m.id);
  }

  return MODEL_CATALOG.filter(
    (m) =>
      m.id !== primaryId &&
      m.supportsTools &&
      m.capabilityTier >= Math.max(2, primary.capabilityTier - 1),
  )
    .sort((a, b) => b.capabilityTier - a.capabilityTier || b.speedTier - a.speedTier)
    .map((m) => m.id);
}

/** Score a model for a given routing context (higher = better fit). */
export function scoreModel(
  profile: ModelProfile,
  taskType: TaskType,
  complexity: Complexity,
  useMaxContext: boolean,
): number {
  let score = 0;

  if (profile.strengths.includes(taskType)) score += 30;
  if (useMaxContext && profile.maxContextSpecialist) score += 25;

  const complexityTier: Record<Complexity, number> = {
    low: 1,
    medium: 2,
    high: 3,
    very_high: 4,
  };
  const needed = complexityTier[complexity];
  score += profile.capabilityTier * 8;

  if (complexity === "low") {
    score += profile.speedTier * 6;
  } else if (complexity === "very_high") {
    score += profile.capabilityTier * 4 - profile.speedTier;
  } else {
    score += profile.speedTier * 2;
  }

  if (profile.capabilityTier < needed - 1) score -= 20;

  return score;
}
