import { McpClientManager } from "@shadow-agent/mcp";
import {
  loadMcpInstallCache,
  getInstallStatusForServer,
  prefetchCatalogPackages,
} from "@shadow-agent/mcp";
import type { IntegrationsSnapshot, IntegrationsPreferences } from "./types.js";
import {
  loadIntegrationsPreferences,
  saveIntegrationsPreferences,
  resolveMcpSearchRoots,
  resolveSkillSearchPaths,
} from "./config.js";
import { discoverSkills } from "../skills/loader.js";

export async function getIntegrationsSnapshot(options: {
  workspaceRoot: string;
  projectRoot?: string;
  skillsDir?: string;
  preferences?: IntegrationsPreferences;
}): Promise<IntegrationsSnapshot> {
  const skillSearchPaths = resolveSkillSearchPaths({
    workspaceRoot: options.workspaceRoot,
    skillsDir: options.skillsDir,
  });

  const mcpRoots = resolveMcpSearchRoots({
    workspaceRoot: options.workspaceRoot,
    projectRoot: options.projectRoot,
  });

  const preferences =
    options.preferences ?? (await loadIntegrationsPreferences());

  const mcpManager = await McpClientManager.fromSearchRoots(mcpRoots);
  const installCache = await loadMcpInstallCache();
  // Never probe live MCP connections when listing — spawns subprocesses and can take minutes.
  const mcpServersRaw = await mcpManager.listServers({ probeIds: [] });
  const skillsRaw = await discoverSkills(skillSearchPaths);

  return {
    mcpConfigPath: mcpManager.configSourcePath,
    catalogCount: mcpManager.catalogCount,
    skillSearchPaths,
    preferences,
    mcpServers: mcpServersRaw.map((s) => ({
      id: s.id,
      name: s.name,
      command: s.command,
      args: s.args,
      disabled: s.disabled,
      enabled: preferences.enabledMcpServers.includes(s.id),
      toolCount: s.toolCount,
      status: s.status,
      error: s.error,
      source: s.source,
      category: s.category,
      description: s.description,
      packageName: s.packageName,
      requiredEnv: s.requiredEnv,
      missingEnv: s.missingEnv,
      envHint: s.envHint,
      official: s.official,
      installStatus: getInstallStatusForServer(s.id, s.packageName, installCache),
      tools: s.tools.map((t) => ({
        name: t.name,
        qualifiedName: t.qualifiedName,
        description: t.description,
      })),
    })),
    skills: skillsRaw.map((s) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      path: s.path,
      source: s.source,
      enabled: preferences.enabledSkills.includes(s.id),
    })),
  };
}

export async function updateIntegrationsPreferences(
  prefs: IntegrationsPreferences,
): Promise<IntegrationsPreferences> {
  await saveIntegrationsPreferences(prefs);
  return prefs;
}

export async function installMcpCatalog(options?: {
  serverIds?: string[];
  force?: boolean;
}) {
  return prefetchCatalogPackages({
    serverIds: options?.serverIds,
    force: options?.force,
  });
}

export {
  loadIntegrationsPreferences,
  saveIntegrationsPreferences,
  resolveMcpSearchRoots,
  resolveSkillSearchPaths,
  getIntegrationsPrefsPath,
} from "./config.js";
export type {
  IntegrationsSnapshot,
  IntegrationsPreferences,
  SkillDefinition,
} from "./types.js";
export { DEFAULT_INTEGRATIONS_PREFERENCES } from "./types.js";
