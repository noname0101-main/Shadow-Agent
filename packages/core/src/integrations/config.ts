import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import type { IntegrationsPreferences } from "./types.js";
import { DEFAULT_INTEGRATIONS_PREFERENCES } from "./types.js";

const PREFS_FILENAME = "integrations.json";

export function getIntegrationsPrefsPath(homeDir?: string): string {
  const home = homeDir ?? os.homedir();
  return path.join(home, ".shadow-agent", PREFS_FILENAME);
}

export async function loadIntegrationsPreferences(
  homeDir?: string,
): Promise<IntegrationsPreferences> {
  const prefsPath = getIntegrationsPrefsPath(homeDir);
  try {
    const raw = await fs.readFile(prefsPath, "utf-8");
    const parsed = JSON.parse(raw) as Partial<IntegrationsPreferences>;
    return {
      enabledMcpServers: Array.isArray(parsed.enabledMcpServers)
        ? parsed.enabledMcpServers.filter((s): s is string => typeof s === "string")
        : [],
      enabledSkills: Array.isArray(parsed.enabledSkills)
        ? parsed.enabledSkills.filter((s): s is string => typeof s === "string")
        : [],
    };
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return { ...DEFAULT_INTEGRATIONS_PREFERENCES };
    }
    throw err;
  }
}

export async function saveIntegrationsPreferences(
  prefs: IntegrationsPreferences,
  homeDir?: string,
): Promise<void> {
  const prefsPath = getIntegrationsPrefsPath(homeDir);
  await fs.mkdir(path.dirname(prefsPath), { recursive: true });
  await fs.writeFile(prefsPath, JSON.stringify(prefs, null, 2), "utf-8");
}

export function resolveSkillSearchPaths(options: {
  workspaceRoot: string;
  skillsDir?: string;
  homeDir?: string;
}): string[] {
  const home = options.homeDir ?? os.homedir();
  const paths: string[] = [];

  if (options.skillsDir) {
    paths.push(path.resolve(options.skillsDir));
  }

  paths.push(path.join(home, ".shadow-agent", "skills"));
  paths.push(path.join(options.workspaceRoot, ".shadow", "skills"));

  const cursorSkills = path.join(home, ".cursor", "skills-cursor");
  paths.push(cursorSkills);

  const claudeSkills = path.join(home, ".claude", "skills");
  paths.push(claudeSkills);

  return [...new Set(paths)];
}

export function resolveMcpSearchRoots(options: {
  workspaceRoot: string;
  projectRoot?: string;
  homeDir?: string;
}): string[] {
  const home = options.homeDir ?? os.homedir();
  const roots = [
    options.projectRoot ?? process.cwd(),
    options.workspaceRoot,
    path.join(home, ".shadow-agent"),
  ];
  return [...new Set(roots.map((r) => path.resolve(r)))];
}
