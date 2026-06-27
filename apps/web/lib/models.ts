export interface ModelOption {
  id: string;
  name: string;
  provider: string;
  description: string;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  {
    id: "anthropic/claude-opus-4.8",
    name: "Claude Opus 4.8",
    provider: "Anthropic",
    description: "Most capable — complex coding & long agent runs",
  },
  {
    id: "anthropic/claude-opus-4.8-fast",
    name: "Claude Opus 4.8 Fast",
    provider: "Anthropic",
    description: "Opus 4.8 with higher output speed",
  },
  {
    id: "anthropic/claude-sonnet-4.6",
    name: "Claude Sonnet 4.6",
    provider: "Anthropic",
    description: "Best balance — fast coding & agents",
  },
  {
    id: "openai/gpt-5.4",
    name: "GPT-5.4",
    provider: "OpenAI",
    description: "Frontier reasoning & general intelligence",
  },
  {
    id: "openai/gpt-5.3-codex",
    name: "GPT-5.3 Codex",
    provider: "OpenAI",
    description: "Optimized for code generation & refactors",
  },
  {
    id: "openai/gpt-5.4-mini",
    name: "GPT-5.4 Mini",
    provider: "OpenAI",
    description: "Fast and efficient for everyday tasks",
  },
  {
    id: "google/gemini-3.1-pro-preview",
    name: "Gemini 3.1 Pro",
    provider: "Google",
    description: "1M context — large codebases & research",
  },
  {
    id: "google/gemini-3-flash-preview",
    name: "Gemini 3 Flash",
    provider: "Google",
    description: "Very fast with strong coding ability",
  },
  {
    id: "deepseek/deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "DeepSeek",
    description: "Best DeepSeek for coding — ~80% SWE-bench, $0.44/$0.87 per M, 1M ctx",
  },
  {
    id: "deepseek/deepseek-v4-flash",
    name: "DeepSeek V4 Flash",
    provider: "DeepSeek",
    description: "Cheapest DeepSeek — fast coding agents, $0.09/$0.18 per M, 1M ctx",
  },
  {
    id: "deepseek/deepseek-v3.2",
    name: "DeepSeek V3.2",
    provider: "DeepSeek",
    description: "Previous gen — solid reasoning, smaller 131K context",
  },
  {
    id: "qwen/qwen3-coder",
    name: "Qwen3 Coder",
    provider: "Qwen",
    description: "Best budget coder — strong agents & refactors (~$0.50/M)",
  },
  {
    id: "qwen/qwen3-coder-flash",
    name: "Qwen3 Coder Flash",
    provider: "Qwen",
    description: "Ultra-fast cheap coding — quick fixes & iterations",
  },
  {
    id: "moonshotai/kimi-k2",
    name: "Kimi K2",
    provider: "Moonshot",
    description: "Agentic coding powerhouse at ~1/3 frontier price",
  },
  {
    id: "mistralai/devstral-small",
    name: "Devstral Small",
    provider: "Mistral",
    description: "Agentic repo edits — Mistral's coding specialist",
  },
  {
    id: "x-ai/grok-code-fast-1",
    name: "Grok Code Fast",
    provider: "xAI",
    description: "Very fast code generation — great for snippets",
  },
  {
    id: "google/gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "Google",
    description: "Cheapest 1M context — solid everyday coding",
  },
  {
    id: "meta-llama/llama-3.3-70b-instruct",
    name: "Llama 3.3 70B",
    provider: "Meta",
    description: "Open model — lowest cost for simple tasks (~$0.10/M)",
  },
  {
    id: "anthropic/claude-haiku-4.5",
    name: "Claude Haiku 4.5",
    provider: "Anthropic",
    description: "Lightning fast for quick iterations",
  },
];

export const DEFAULT_MODEL = AVAILABLE_MODELS[0]!.id;

/** Sentinel value — dynamic routing picks the best model per request. */
export const AUTO_MODEL = "__auto__";

export type ThinkingLevel = "low" | "medium" | "high" | "very_high";

export const AUTO_THINKING = "__auto__";

export const THINKING_LEVELS: Array<{
  id: ThinkingLevel;
  label: string;
  description: string;
}> = [
  { id: "low", label: "Low", description: "Fast responses, minimal reasoning" },
  { id: "medium", label: "Medium", description: "Balanced speed and depth" },
  { id: "high", label: "High", description: "Deeper analysis for hard tasks" },
  {
    id: "very_high",
    label: "Very high",
    description: "Maximum reasoning for complex work",
  },
];
