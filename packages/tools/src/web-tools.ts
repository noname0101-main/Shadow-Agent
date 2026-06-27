import { tool } from "@openrouter/agent";
import { z } from "zod";
import { ensureWorkspaceExists, type ToolsConfig } from "./utils.js";

const MAX_RESPONSE_BYTES = 500_000;
const FETCH_TIMEOUT_MS = 20_000;

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 30_000);
}

export function createWebTools(_config: ToolsConfig) {
  const webFetchTool = tool({
    name: "web_fetch",
    description:
      "Fetch a public URL and return its text content. Use for documentation, API references, npm package info, or research. Does not execute JavaScript.",
    inputSchema: z.object({
      url: z.string().url().describe("HTTP or HTTPS URL to fetch"),
    }),
    execute: async ({ url }) => {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        throw new Error("Only HTTP/HTTPS URLs are allowed");
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

      try {
        const response = await fetch(url, {
          signal: controller.signal,
          headers: {
            "User-Agent": "Shadow-Agent/1.0 (coding agent)",
            Accept: "text/html,application/json,text/plain,*/*",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const buffer = await response.arrayBuffer();
        if (buffer.byteLength > MAX_RESPONSE_BYTES) {
          throw new Error(`Response too large (${buffer.byteLength} bytes, max ${MAX_RESPONSE_BYTES})`);
        }

        const contentType = response.headers.get("content-type") ?? "";
        const raw = new TextDecoder().decode(buffer);

        const content = contentType.includes("html")
          ? stripHtml(raw)
          : raw.slice(0, 30_000);

        return {
          url,
          status: response.status,
          contentType,
          length: content.length,
          content,
        };
      } finally {
        clearTimeout(timer);
      }
    },
  });

  return [webFetchTool] as const;
}
