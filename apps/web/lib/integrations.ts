export interface IntegrationsSnapshot {
  mcpConfigPath?: string;
  catalogCount: number;
  mcpServers: McpServerEntry[];
  skills: SkillEntry[];
  preferences: IntegrationsPreferences;
  skillSearchPaths: string[];
}

export interface IntegrationsPreferences {
  enabledMcpServers: string[];
  enabledSkills: string[];
}

export interface McpServerEntry {
  id: string;
  name: string;
  command: string;
  args: string[];
  disabled: boolean;
  enabled: boolean;
  toolCount: number;
  status: "connected" | "disconnected" | "error" | "available";
  error?: string;
  source?: "catalog" | "custom";
  category?: string;
  description?: string;
  packageName?: string;
  requiredEnv?: string[];
  missingEnv?: string[];
  envHint?: string;
  official?: boolean;
  installStatus?: "installed" | "failed" | "not_installed";
  tools: Array<{
    name: string;
    qualifiedName: string;
    description?: string;
  }>;
}

export interface SkillEntry {
  id: string;
  name: string;
  description: string;
  path: string;
  source: "shadow" | "workspace" | "cursor" | "custom";
  enabled: boolean;
}

export const MCP_CATEGORY_LABELS: Record<string, string> = {
  web: "Web & Search",
  developer: "Developer Tools",
  database: "Databases",
  productivity: "Productivity",
  cloud: "Cloud & APIs",
  browser: "Browser & Automation",
  memory: "Memory & AI",
  demo: "Demo & Testing",
};

const PREFS_STORAGE_KEY = "shadow-agent-integrations-prefs";

export function loadLocalIntegrationsPrefs(): IntegrationsPreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as IntegrationsPreferences;
    return {
      enabledMcpServers: parsed.enabledMcpServers ?? [],
      enabledSkills: parsed.enabledSkills ?? [],
    };
  } catch {
    return null;
  }
}

export function saveLocalIntegrationsPrefs(prefs: IntegrationsPreferences): void {
  localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
}

export async function fetchIntegrations(): Promise<IntegrationsSnapshot> {
  const res = await fetch("/api/integrations");
  if (!res.ok) throw new Error("Failed to load integrations");
  return res.json() as Promise<IntegrationsSnapshot>;
}

export async function saveIntegrations(
  prefs: IntegrationsPreferences,
): Promise<IntegrationsSnapshot> {
  const res = await fetch("/api/integrations", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(prefs),
  });
  if (!res.ok) throw new Error("Failed to save integrations");
  const snapshot = (await res.json()) as IntegrationsSnapshot;
  saveLocalIntegrationsPrefs(snapshot.preferences);
  return snapshot;
}

export interface InstallMcpResult {
  installed: number;
  failed: number;
  skipped: number;
  snapshot: IntegrationsSnapshot;
}

export async function installMcpCatalog(options?: {
  serverIds?: string[];
  force?: boolean;
}): Promise<InstallMcpResult> {
  const res = await fetch("/api/integrations/install", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(options ?? {}),
  });
  if (!res.ok) throw new Error("Failed to install MCP packages");
  return res.json() as Promise<InstallMcpResult>;
}

export function installStatusLabel(
  status: McpServerEntry["installStatus"],
): string {
  switch (status) {
    case "installed":
      return "Installed";
    case "failed":
      return "Install failed";
    case "not_installed":
      return "Not installed";
    default:
      return "Not installed";
  }
}

export function sourceLabel(source: SkillEntry["source"]): string {
  switch (source) {
    case "shadow":
      return "Shadow Agent";
    case "workspace":
      return "Workspace";
    case "cursor":
      return "Cursor";
    case "custom":
      return "Custom";
    default: {
      const _exhaustive: never = source;
      return _exhaustive;
    }
  }
}

export function mcpStatusLabel(status: McpServerEntry["status"]): string {
  switch (status) {
    case "connected":
      return "Connected";
    case "available":
      return "Ready";
    case "disconnected":
      return "Offline";
    case "error":
      return "Error";
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}
