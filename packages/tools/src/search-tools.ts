import fs from "node:fs/promises";
import path from "node:path";
import { tool } from "@openrouter/agent";
import { z } from "zod";
import {
  ensureWorkspaceExists,
  resolveWorkspacePath,
  type ToolsConfig,
} from "./utils.js";

async function walkDirectory(
  dir: string,
  matcher: (filePath: string, content: string) => boolean,
  workspaceRoot: string,
): Promise<Array<{ path: string; matches: string[] }>> {
  const results: Array<{ path: string; matches: string[] }> = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.name === "node_modules" || entry.name === ".git") {
      continue;
    }

    if (entry.isDirectory()) {
      results.push(
        ...(await walkDirectory(fullPath, matcher, workspaceRoot)),
      );
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    try {
      const content = await fs.readFile(fullPath, "utf-8");
      if (matcher(fullPath, content)) {
        const relativePath = path
          .relative(workspaceRoot, fullPath)
          .replace(/\\/g, "/");
        const lines = content.split("\n");
        const matches: string[] = [];

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          if (line !== undefined && matcher(fullPath, line)) {
            matches.push(`${i + 1}: ${line.trim().slice(0, 200)}`);
          }
        }

        results.push({ path: relativePath, matches: matches.slice(0, 20) });
      }
    } catch {
      // Skip binary or unreadable files
    }
  }

  return results;
}

async function globWalk(
  dir: string,
  pattern: RegExp,
  workspaceRoot: string,
): Promise<string[]> {
  const results: string[] = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.name === "node_modules" || entry.name === ".git") {
      continue;
    }

    if (entry.isDirectory()) {
      results.push(...(await globWalk(fullPath, pattern, workspaceRoot)));
      continue;
    }

    const relativePath = path
      .relative(workspaceRoot, fullPath)
      .replace(/\\/g, "/");

    if (pattern.test(relativePath)) {
      results.push(relativePath);
    }
  }

  return results;
}

function globToRegExp(globPattern: string): RegExp {
  const escaped = globPattern
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, "{{GLOBSTAR}}")
    .replace(/\*/g, "[^/]*")
    .replace(/{{GLOBSTAR}}/g, ".*")
    .replace(/\?/g, ".");
  return new RegExp(`^${escaped}$`, "i");
}

export function createSearchTools(config: ToolsConfig) {
  ensureWorkspaceExists(config.workspaceRoot);

  const grepTool = tool({
    name: "grep",
    description:
      "Search for a regex pattern in workspace files. Returns matching lines with file paths.",
    inputSchema: z.object({
      pattern: z.string().describe("Regex pattern to search for"),
      path: z
        .string()
        .default(".")
        .describe("Directory within workspace to search"),
    }),
    execute: async ({ pattern, path: searchPath }) => {
      const resolved = resolveWorkspacePath(config.workspaceRoot, searchPath);
      let regex: RegExp;
      try {
        regex = new RegExp(pattern, "i");
      } catch {
        throw new Error(`Invalid regex pattern: ${pattern}`);
      }

      const matcher = (_filePath: string, content: string) =>
        regex.test(content);

      const results = await walkDirectory(
        resolved,
        matcher,
        config.workspaceRoot,
      );

      return {
        pattern,
        matchCount: results.length,
        results: results.slice(0, 50),
      };
    },
  });

  const globFilesTool = tool({
    name: "glob_files",
    description:
      "Find files matching a glob pattern within the workspace (e.g. **/*.ts, src/**/*.js).",
    inputSchema: z.object({
      pattern: z
        .string()
        .describe("Glob pattern relative to workspace root"),
    }),
    execute: async ({ pattern }) => {
      const regex = globToRegExp(pattern);
      const files = await globWalk(
        config.workspaceRoot,
        regex,
        config.workspaceRoot,
      );
      return {
        pattern,
        count: files.length,
        files: files.slice(0, 100),
      };
    },
  });

  return [grepTool, globFilesTool] as const;
}
