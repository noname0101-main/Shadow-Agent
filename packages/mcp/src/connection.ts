import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { tool } from "@openrouter/agent";
import type { McpServerConfig, McpToolInfo } from "./types.js";
import { z } from "zod";
import { jsonSchemaToZod } from "./json-schema-to-zod.js";
import { sanitizeToolName } from "./config.js";

function formatToolResult(result: {
  content: Array<{ type: string; text?: string }>;
  isError?: boolean;
}): string {
  const parts = result.content
    .filter((c) => c.type === "text" && c.text)
    .map((c) => c.text!);
  const text = parts.join("\n") || JSON.stringify(result.content);
  return result.isError ? `Error: ${text}` : text;
}

export class McpServerConnection {
  readonly id: string;
  private client: Client | null = null;
  private transport: StdioClientTransport | null = null;
  private connected = false;
  lastError?: string;

  constructor(
    id: string,
    private readonly config: McpServerConfig,
  ) {
    this.id = id;
  }

  async connect(timeoutMs = 15_000): Promise<void> {
    if (this.connected && this.client) return;

    this.client = new Client(
      { name: "shadow-agent", version: "1.0.0" },
      { capabilities: {} },
    );

    this.transport = new StdioClientTransport({
      command: this.config.command,
      args: this.config.args ?? [],
      env: {
        ...Object.fromEntries(
          Object.entries(process.env).filter(
            (entry): entry is [string, string] => entry[1] !== undefined,
          ),
        ),
        ...this.config.env,
      },
      stderr: "pipe",
    });

    await Promise.race([
      this.client.connect(this.transport),
      new Promise<never>((_, reject) => {
        setTimeout(
          () => reject(new Error(`Connection timed out after ${timeoutMs / 1000}s`)),
          timeoutMs,
        );
      }),
    ]);
    this.connected = true;
    this.lastError = undefined;
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      try {
        await this.client.close();
      } catch {
        // ignore close errors
      }
    }
    this.client = null;
    this.transport = null;
    this.connected = false;
  }

  async listToolInfos(): Promise<McpToolInfo[]> {
    await this.connect();
    if (!this.client) return [];

    const { tools } = await this.client.listTools();
    return tools.map((t) => ({
      name: t.name,
      qualifiedName: sanitizeToolName(this.id, t.name),
      description: t.description,
      serverId: this.id,
    }));
  }

  async createOpenRouterTools(): Promise<{
    tools: ReturnType<typeof tool>[];
    toolInfos: McpToolInfo[];
  }> {
    await this.connect();
    if (!this.client) return { tools: [], toolInfos: [] };

    const { tools: mcpTools } = await this.client.listTools();
    const openRouterTools: ReturnType<typeof tool>[] = [];
    const toolInfos: McpToolInfo[] = [];

    for (const mcpTool of mcpTools) {
      const qualifiedName = sanitizeToolName(this.id, mcpTool.name);
      const serverId = this.id;
      const toolName = mcpTool.name;
      const client = this.client;

      toolInfos.push({
        name: toolName,
        qualifiedName,
        description: mcpTool.description,
        serverId,
      });

      openRouterTools.push(
        tool({
          name: qualifiedName,
          description:
            mcpTool.description ??
            `MCP tool "${toolName}" from server "${serverId}"`,
          inputSchema: jsonSchemaToZod(
            mcpTool.inputSchema as Record<string, unknown> | undefined,
          ) as z.ZodObject<Record<string, z.ZodTypeAny>>,
          execute: async (args) => {
            const result = await client.callTool({
              name: toolName,
              arguments: args as Record<string, unknown>,
            });
            return formatToolResult(
              result as {
                content: Array<{ type: string; text?: string }>;
                isError?: boolean;
              },
            );
          },
        }),
      );
    }

    return { tools: openRouterTools, toolInfos };
  }
}
