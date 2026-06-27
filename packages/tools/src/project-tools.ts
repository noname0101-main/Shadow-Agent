import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { tool } from "@openrouter/agent";
import { z } from "zod";
import {
  ensureWorkspaceExists,
  resolveWorkspacePath,
  type ToolsConfig,
} from "./utils.js";

async function runGit(
  workspaceRoot: string,
  args: string[],
  cwd?: string,
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  const workDir = cwd
    ? resolveWorkspacePath(workspaceRoot, cwd)
    : workspaceRoot;

  return new Promise((resolve, reject) => {
    const child = spawn("git", args, {
      cwd: workDir,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    child.stdout?.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr?.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    child.on("close", (code) => {
      resolve({
        stdout: stdout.slice(0, 20_000),
        stderr: stderr.slice(0, 10_000),
        exitCode: code ?? 1,
      });
    });
    child.on("error", reject);
  });
}

export function createGitTools(config: ToolsConfig) {
  ensureWorkspaceExists(config.workspaceRoot);

  const gitStatusTool = tool({
    name: "git_status",
    description: "Show git status for a directory in the workspace (or workspace root).",
    inputSchema: z.object({
      path: z.string().default(".").describe("Directory within workspace"),
    }),
    execute: async ({ path: dirPath }) => {
      const result = await runGit(config.workspaceRoot, ["status", "--short", "--branch"], dirPath);
      return {
        path: dirPath,
        ...result,
        output: result.stdout || result.stderr || "(no output)",
      };
    },
  });

  const gitDiffTool = tool({
    name: "git_diff",
    description: "Show git diff (staged or unstaged changes) in a workspace directory.",
    inputSchema: z.object({
      path: z.string().default(".").describe("Directory within workspace"),
      staged: z.boolean().optional().describe("Show staged changes (--cached)"),
    }),
    execute: async ({ path: dirPath, staged }) => {
      const args = staged ? ["diff", "--cached"] : ["diff"];
      const result = await runGit(config.workspaceRoot, args, dirPath);
      return {
        path: dirPath,
        staged: staged ?? false,
        ...result,
        output: result.stdout || "(no changes)",
      };
    },
  });

  const gitLogTool = tool({
    name: "git_log",
    description: "Show recent git commit history for a workspace directory.",
    inputSchema: z.object({
      path: z.string().default(".").describe("Directory within workspace"),
      count: z.number().int().min(1).max(50).default(10),
    }),
    execute: async ({ path: dirPath, count }) => {
      const result = await runGit(
        config.workspaceRoot,
        ["log", `--max-count=${count}`, "--oneline", "--decorate"],
        dirPath,
      );
      return {
        path: dirPath,
        ...result,
        output: result.stdout || result.stderr || "(no commits)",
      };
    },
  });

  return [gitStatusTool, gitDiffTool, gitLogTool] as const;
}

export function createProjectTools(config: ToolsConfig) {
  ensureWorkspaceExists(config.workspaceRoot);

  const analyzeWorkspaceTool = tool({
    name: "analyze_workspace",
    description:
      "Analyze the workspace: list projects, detect tech stacks (Node, Python, React, etc.), and summarize structure. Use at the start of complex tasks.",
    inputSchema: z.object({
      path: z.string().default(".").describe("Directory to analyze"),
    }),
    execute: async ({ path: dirPath }) => {
      const resolved = resolveWorkspacePath(config.workspaceRoot, dirPath);
      const analysis = await analyzeDir(resolved, config.workspaceRoot, dirPath);
      return analysis;
    },
  });

  return [analyzeWorkspaceTool] as const;
}

async function analyzeDir(
  absPath: string,
  workspaceRoot: string,
  relPath: string,
): Promise<{
  path: string;
  type: string;
  stack: string | null;
  fileCount: number;
  dirCount: number;
  keyFiles: string[];
  subprojects: Array<{ name: string; stack: string | null }>;
}> {
  const entries = await fs.readdir(absPath, { withFileTypes: true });
  let fileCount = 0;
  let dirCount = 0;
  const keyFiles: string[] = [];
  const subprojects: Array<{ name: string; stack: string | null }> = [];

  const keyNames = new Set([
    "package.json", "tsconfig.json", "requirements.txt", "pyproject.toml",
    "Cargo.toml", "go.mod", "index.html", "README.md", "docker-compose.yml",
    ".env.example", "vite.config.ts", "next.config.js", "next.config.mjs",
  ]);

  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;

    if (entry.isDirectory()) {
      dirCount++;
      const subStack = await detectStackQuick(path.join(absPath, entry.name));
      if (subStack) {
        subprojects.push({ name: entry.name, stack: subStack });
      }
    } else {
      fileCount++;
      if (keyNames.has(entry.name)) {
        keyFiles.push(entry.name);
      }
    }
  }

  const stack = await detectStackQuick(absPath);

  return {
    path: relPath,
    type: dirCount > 0 ? "directory" : "file",
    stack,
    fileCount,
    dirCount,
    keyFiles,
    subprojects: subprojects.slice(0, 20),
  };
}

async function detectStackQuick(dir: string): Promise<string | null> {
  try {
    const pkgPath = path.join(dir, "package.json");
    const raw = await fs.readFile(pkgPath, "utf-8");
    const pkg = JSON.parse(raw) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const all = { ...pkg.dependencies, ...pkg.devDependencies };
    if (all.next) return "Next.js";
    if (all.vite && all.react) return "React + Vite";
    if (all.react) return "React";
    if (all.express) return "Express";
    if (all["@nestjs/core"]) return "NestJS";
    return "Node.js";
  } catch {
    // no package.json
  }

  for (const [file, stack] of [
    ["requirements.txt", "Python"],
    ["pyproject.toml", "Python"],
    ["Cargo.toml", "Rust"],
    ["go.mod", "Go"],
    ["index.html", "HTML/Web"],
  ] as const) {
    try {
      await fs.access(path.join(dir, file));
      return stack;
    } catch {
      // continue
    }
  }
  return null;
}
