import fs from "node:fs/promises";
import path from "node:path";
import type { McpConfigFile, McpServerConfig } from "./types.js";

const CONFIG_FILENAMES = [".mcp.json", "mcp.json"] as const;

export function resolveMcpConfigPaths(searchRoots: string[]): string[] {
  const paths: string[] = [];
  for (const root of searchRoots) {
    for (const name of CONFIG_FILENAMES) {
      paths.push(path.join(root, name));
    }
  }
  return paths;
}

export async function loadMcpConfig(
  searchRoots: string[],
): Promise<{ servers: Record<string, McpServerConfig>; sourcePath?: string }> {
  for (const configPath of resolveMcpConfigPaths(searchRoots)) {
    try {
      const raw = await fs.readFile(configPath, "utf-8");
      const parsed = JSON.parse(raw) as McpConfigFile;
      if (parsed.mcpServers && Object.keys(parsed.mcpServers).length > 0) {
        return { servers: parsed.mcpServers, sourcePath: configPath };
      }
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") continue;
      throw err;
    }
  }
  return { servers: {} };
}

export function sanitizeToolName(serverId: string, toolName: string): string {
  const safeServer = serverId.replace(/[^a-zA-Z0-9_]/g, "_");
  const safeTool = toolName.replace(/[^a-zA-Z0-9_]/g, "_");
  return `mcp_${safeServer}__${safeTool}`.slice(0, 64);
}
