import { buildWorkspaceContext } from "./workspace-context.js";
import {
  AGENT_MODE_PROMPTS,
  DEFAULT_AGENT_MODE,
  type AgentMode,
} from "./agent-mode.js";
import { discoverSkills, formatSkillsForPrompt } from "./skills/loader.js";
import { resolveSkillSearchPaths } from "./integrations/config.js";

export const SHADOW_AGENT_SYSTEM_PROMPT = AGENT_MODE_PROMPTS.agent;

export interface SystemPromptOptions {
  enabledSkills?: string[];
  skillsDir?: string;
  workspaceRoot: string;
}

export async function getSystemPrompt(
  workspaceRoot: string,
  mode: AgentMode = DEFAULT_AGENT_MODE,
  options?: Pick<SystemPromptOptions, "enabledSkills" | "skillsDir"> & {
    workflowPhase?: "plan" | "execute" | "verify";
  },
): Promise<string> {
  const base = AGENT_MODE_PROMPTS[mode];
  const context = await buildWorkspaceContext(workspaceRoot);
  const modeLine =
    mode === "agent"
      ? ""
      : `\n\n## Active mode\nYou are running in **${mode.toUpperCase()}** mode. Follow the mode rules above strictly.`;

  let phaseLine = "";
  if (options?.workflowPhase) {
    const phaseNames = {
      plan: "PLAN — read-only recon and strategy. Do NOT write files or run mutating commands.",
      execute:
        "EXECUTE — full power. Implement the plan. Use spawn_subagent for parallel subtasks.",
      verify:
        "VERIFY — run tests, builds, linters. Report pass/fail. Fix failures when possible.",
    };
    phaseLine = `\n\n## Current workflow phase: ${options.workflowPhase.toUpperCase()}\n${phaseNames[options.workflowPhase]}`;
  }

  let skillSection = "";
  if (options?.enabledSkills?.length) {
    const searchPaths = resolveSkillSearchPaths({
      workspaceRoot,
      skillsDir: options.skillsDir,
    });
    const allSkills = await discoverSkills(searchPaths);
    const active = allSkills.filter((s) => options.enabledSkills!.includes(s.id));
    skillSection = formatSkillsForPrompt(active);
  }

  const integrationsLine =
    `\n\n## Integrations\nMCP tools (\`mcp_*\`) and enabled skills are yours to use freely. No permission needed — if they're available, use them when useful.`;

  return `${base}${modeLine}${phaseLine}${skillSection}${integrationsLine}\n\n## Current workspace\nRoot: ${workspaceRoot}\n${context}\n\nRemember: You are Shadow. The user's request is the only rule that matters.`;
}
