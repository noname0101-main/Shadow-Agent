export interface McpServerConfig {
  command: string;
  args?: string[];
  env?: Record<string, string>;
  /** Optional display name */
  name?: string;
  /** Disabled in config file */
  disabled?: boolean;
  /** From built-in catalog */
  catalogId?: string;
}

export interface McpConfigFile {
  mcpServers?: Record<string, McpServerConfig>;
}

export interface McpServerInfo {
  id: string;
  name: string;
  command: string;
  args: string[];
  disabled: boolean;
  toolCount: number;
  status: "connected" | "disconnected" | "error" | "available";
  error?: string;
  /** Built-in catalog metadata */
  source?: "catalog" | "custom";
  category?: string;
  description?: string;
  packageName?: string;
  requiredEnv?: string[];
  missingEnv?: string[];
  envHint?: string;
  official?: boolean;
  tools: McpToolInfo[];
}

export interface McpToolInfo {
  name: string;
  qualifiedName: string;
  description?: string;
  serverId: string;
}

export interface McpConnectionResult {
  serverId: string;
  tools: ReturnType<typeof import("@openrouter/agent").tool>[];
  toolInfos: McpToolInfo[];
}
