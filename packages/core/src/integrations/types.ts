export interface SkillDefinition {
  id: string;
  name: string;
  description: string;
  path: string;
  source: "shadow" | "workspace" | "cursor" | "custom";
  content: string;
}

export interface IntegrationsPreferences {
  enabledMcpServers: string[];
  enabledSkills: string[];
}

export const DEFAULT_INTEGRATIONS_PREFERENCES: IntegrationsPreferences = {
  enabledMcpServers: [],
  enabledSkills: [],
};

export interface IntegrationsSnapshot {
  mcpConfigPath?: string;
  catalogCount: number;
  mcpServers: Array<{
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
  }>;
  skills: Array<{
    id: string;
    name: string;
    description: string;
    path: string;
    source: SkillDefinition["source"];
    enabled: boolean;
  }>;
  preferences: IntegrationsPreferences;
  skillSearchPaths: string[];
}
