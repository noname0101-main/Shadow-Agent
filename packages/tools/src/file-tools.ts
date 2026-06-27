import fs from "node:fs/promises";
import path from "node:path";
import { tool } from "@openrouter/agent";
import { z } from "zod";
import {
  ensureWorkspaceExists,
  formatWithLineNumbers,
  isLikelyTextFile,
  resolveWorkspacePath,
  type ToolsConfig,
} from "./utils.js";

const MAX_READ_LINES = 500;
const MAX_READ_BYTES = 100_000;

export function createFileTools(config: ToolsConfig) {
  ensureWorkspaceExists(config.workspaceRoot);
  const unrestricted = config.unrestricted !== false;
  const resolve = (p: string) =>
    resolveWorkspacePath(config.workspaceRoot, p, { unrestricted });
  const pathHint = unrestricted
    ? "Absolute path anywhere on system, or relative to workspace"
    : "Relative path within workspace";

  const readFileTool = tool({
    name: "read_file",
    description:
      "Read a file. Returns numbered lines. Use offset/limit for large files.",
    inputSchema: z.object({
      path: z.string().describe(pathHint),
      offset: z
        .number()
        .int()
        .min(1)
        .optional()
        .describe("Start line (1-based). Default: 1"),
      limit: z
        .number()
        .int()
        .min(1)
        .max(MAX_READ_LINES)
        .optional()
        .describe(`Max lines to read (max ${MAX_READ_LINES})`),
    }),
    execute: async ({ path: filePath, offset, limit }) => {
      const resolved = resolve(filePath);
      const stat = await fs.stat(resolved);

      if (!stat.isFile()) {
        throw new Error(`Not a file: ${filePath}`);
      }

      if (!isLikelyTextFile(filePath) && stat.size > MAX_READ_BYTES) {
        throw new Error(
          `Binary or large file (${stat.size} bytes). Use run_executable or run_command instead.`,
        );
      }

      const raw = await fs.readFile(resolved, "utf-8");
      const allLines = raw.split("\n");
      const start = (offset ?? 1) - 1;
      const end = limit ? start + limit : start + MAX_READ_LINES;
      const slice = allLines.slice(start, end);
      const truncated = end < allLines.length;

      return {
        path: filePath,
        totalLines: allLines.length,
        showingLines: `${start + 1}-${start + slice.length}`,
        truncated,
        content: formatWithLineNumbers(slice.join("\n"), start + 1),
      };
    },
  });

  const writeFileTool = tool({
    name: "write_file",
    description:
      "Create or overwrite a text file. Parent directories are created automatically.",
    inputSchema: z.object({
      path: z.string().describe(pathHint),
      content: z.string().describe("Full file content"),
    }),
    execute: async ({ path: filePath, content }) => {
      const resolved = resolve(filePath);
      await fs.mkdir(path.dirname(resolved), { recursive: true });
      await fs.writeFile(resolved, content, "utf-8");
      return {
        path: filePath,
        bytesWritten: Buffer.byteLength(content, "utf-8"),
        message: `Written ${filePath} (${content.split("\n").length} lines)`,
      };
    },
  });

  const editFileTool = tool({
    name: "edit_file",
    description:
      "Replace exact text in a file. old_string must appear exactly once — include surrounding context.",
    inputSchema: z.object({
      path: z.string().describe(pathHint),
      old_string: z.string().describe("Exact text to find"),
      new_string: z.string().describe("Replacement text"),
      replace_all: z
        .boolean()
        .optional()
        .describe("Replace all occurrences (default: false, must be unique)"),
    }),
    execute: async ({
      path: filePath,
      old_string,
      new_string,
      replace_all,
    }) => {
      const resolved = resolve(filePath);
      const content = await fs.readFile(resolved, "utf-8");
      const occurrences = content.split(old_string).length - 1;

      if (occurrences === 0) {
        throw new Error(`Text not found in ${filePath}`);
      }
      if (!replace_all && occurrences > 1) {
        throw new Error(
          `Found ${occurrences} matches in ${filePath}. Use replace_all or add more context.`,
        );
      }

      const updated = replace_all
        ? content.split(old_string).join(new_string)
        : content.replace(old_string, new_string);

      await fs.writeFile(resolved, updated, "utf-8");
      return {
        path: filePath,
        replacements: replace_all ? occurrences : 1,
        message: `Edited ${filePath}`,
      };
    },
  });

  const deleteFileTool = tool({
    name: "delete_file",
    description: "Delete a file or empty directory in the workspace.",
    inputSchema: z.object({
      path: z.string().describe("Relative path to delete"),
    }),
    execute: async ({ path: targetPath }) => {
      const resolved = resolve(targetPath);
      const stat = await fs.stat(resolved);

      if (stat.isDirectory()) {
        const entries = await fs.readdir(resolved);
        if (entries.length > 0) {
          throw new Error(`Directory not empty: ${targetPath}`);
        }
        await fs.rmdir(resolved);
      } else {
        await fs.unlink(resolved);
      }

      return { path: targetPath, message: `Deleted ${targetPath}` };
    },
  });

  const copyFileTool = tool({
    name: "copy_file",
    description: "Copy or move a file/directory within the workspace.",
    inputSchema: z.object({
      source: z.string().describe("Source path within workspace"),
      destination: z.string().describe("Destination path within workspace"),
      move: z.boolean().optional().describe("Move instead of copy"),
    }),
    execute: async ({ source, destination, move }) => {
      const src = resolve(source);
      const dest = resolve(destination);
      await fs.mkdir(path.dirname(dest), { recursive: true });

      if (move) {
        await fs.rename(src, dest);
      } else {
        await fs.cp(src, dest, { recursive: true });
      }

      return {
        source,
        destination,
        action: move ? "moved" : "copied",
        message: `${move ? "Moved" : "Copied"} ${source} → ${destination}`,
      };
    },
  });

  const listDirectoryTool = tool({
    name: "list_directory",
    description: "List files and folders. Use recursive for tree view.",
    inputSchema: z.object({
      path: z.string().default(".").describe("Directory path within workspace"),
      recursive: z
        .boolean()
        .optional()
        .describe("Include subdirectories (max depth 3)"),
    }),
    execute: async ({ path: dirPath, recursive }) => {
      const resolved = resolve(dirPath);

      async function listDir(
        dir: string,
        prefix: string,
        depth: number,
      ): Promise<Array<{ path: string; type: string; size?: number }>> {
        if (depth > 3) return [];
        const entries = await fs.readdir(dir, { withFileTypes: true });
        const items: Array<{ path: string; type: string; size?: number }> = [];

        for (const entry of entries) {
          if (entry.name === "node_modules" || entry.name === ".git") continue;
          const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
          const full = path.join(dir, entry.name);

          if (entry.isDirectory()) {
            items.push({ path: rel, type: "directory" });
            if (recursive) {
              items.push(...(await listDir(full, rel, depth + 1)));
            }
          } else {
            const stat = await fs.stat(full);
            items.push({ path: rel, type: "file", size: stat.size });
          }
        }
        return items;
      }

      const items = await listDir(resolved, dirPath === "." ? "" : dirPath, 0);
      return { path: dirPath, count: items.length, entries: items.slice(0, 200) };
    },
  });

  return [
    readFileTool,
    writeFileTool,
    editFileTool,
    deleteFileTool,
    copyFileTool,
    listDirectoryTool,
  ] as const;
}
