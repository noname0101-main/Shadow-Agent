import type { McpServerConfig, McpServerInfo, McpToolInfo } from "./types.js";
import { loadMcpConfig } from "./config.js";
import { McpServerConnection } from "./connection.js";
import {
  MCP_SERVER_CATALOG,
  catalogEntryMissingEnv,
  getCatalogEntry,
  mergeMcpConfigs,
} from "./catalog.js";

export interface ListServersOptions {
  /** Only probe these server ids (others show as available/disconnected). */
  probeIds?: string[];
}

export class McpClientManager {
  private readonly connections = new Map<string, McpServerConnection>();
  private readonly serverConfigs: Record<string, McpServerConfig>;
  readonly configSourcePath?: string;
  readonly catalogCount: number;

  constructor(
    serverConfigs: Record<string, McpServerConfig>,
    configSourcePath?: string,
  ) {
    this.serverConfigs = serverConfigs;
    this.configSourcePath = configSourcePath;
    this.catalogCount = MCP_SERVER_CATALOG.length;
  }

  static async fromSearchRoots(searchRoots: string[]): Promise<McpClientManager> {
    const { servers, sourcePath } = await loadMcpConfig(searchRoots);
    const merged = mergeMcpConfigs(MCP_SERVER_CATALOG, servers);
    return new McpClientManager(merged, sourcePath);
  }

  getServerIds(): string[] {
    return Object.keys(this.serverConfigs);
  }

  getServerConfig(id: string): McpServerConfig | undefined {
    return this.serverConfigs[id];
  }

  private getConnection(id: string): McpServerConnection | null {
    const config = this.serverConfigs[id];
    if (!config || config.disabled) return null;

    const catalogEntry = getCatalogEntry(id);
    if (catalogEntry && catalogEntryMissingEnv(catalogEntry).length > 0) {
      return null;
    }

    let conn = this.connections.get(id);
    if (!conn) {
      conn = new McpServerConnection(id, config);
      this.connections.set(id, conn);
    }
    return conn;
  }

  private buildServerMeta(id: string, config: McpServerConfig) {
    const catalogEntry = getCatalogEntry(id);
    const isCatalog = Boolean(catalogEntry);
    const missingEnv = catalogEntry ? catalogEntryMissingEnv(catalogEntry) : [];

    return {
      id,
      name: config.name ?? catalogEntry?.name ?? id,
      command: config.command,
      args: config.args ?? [],
      disabled: config.disabled ?? false,
      source: isCatalog ? ("catalog" as const) : ("custom" as const),
      category: catalogEntry?.category,
      description: catalogEntry?.description,
      packageName: catalogEntry?.packageName,
      requiredEnv: catalogEntry?.requiredEnv,
      missingEnv: missingEnv.length > 0 ? missingEnv : undefined,
      envHint: catalogEntry?.envHint,
      official: catalogEntry?.official,
    };
  }

  async listServers(options?: ListServersOptions): Promise<McpServerInfo[]> {
    const probeIds = options?.probeIds;
    const results: McpServerInfo[] = [];

    for (const id of this.getServerIds()) {
      const config = this.serverConfigs[id]!;
      const meta = this.buildServerMeta(id, config);
      const shouldProbe =
        probeIds !== undefined &&
        probeIds.length > 0 &&
        probeIds.includes(id);

      if (!shouldProbe) {
        results.push({
          ...meta,
          toolCount: 0,
          status: "available",
          tools: [],
        });
        continue;
      }

      if (meta.missingEnv?.length) {
        results.push({
          ...meta,
          toolCount: 0,
          status: "error",
          error: `Missing env: ${meta.missingEnv.join(", ")}`,
          tools: [],
        });
        continue;
      }

      const conn = this.getConnection(id);
      if (!conn) {
        results.push({
          ...meta,
          toolCount: 0,
          status: "disconnected",
          tools: [],
        });
        continue;
      }

      try {
        const tools = await conn.listToolInfos();
        results.push({
          ...meta,
          toolCount: tools.length,
          status: "connected",
          tools,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        conn.lastError = msg;
        results.push({
          ...meta,
          toolCount: 0,
          status: "error",
          error: msg,
          tools: [],
        });
      }
    }

    return results;
  }

  async getToolsForServers(serverIds: string[]): Promise<{
    tools: ReturnType<typeof import("@openrouter/agent").tool>[];
    toolInfos: McpToolInfo[];
  }> {
    const allTools: ReturnType<typeof import("@openrouter/agent").tool>[] = [];
    const allInfos: McpToolInfo[] = [];

    for (const id of serverIds) {
      const conn = this.getConnection(id);
      if (!conn) continue;

      try {
        const { tools, toolInfos } = await conn.createOpenRouterTools();
        allTools.push(...tools);
        allInfos.push(...toolInfos);
      } catch (err) {
        conn.lastError = err instanceof Error ? err.message : String(err);
      }
    }

    return { tools: allTools, toolInfos: allInfos };
  }

  async disconnectAll(): Promise<void> {
    await Promise.all(
      [...this.connections.values()].map((c) => c.disconnect()),
    );
    this.connections.clear();
  }
}
