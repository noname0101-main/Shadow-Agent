import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { tool } from "@openrouter/agent";
import { z } from "zod";
import {
  ensureWorkspaceExists,
  resolveWorkDir,
  resolveWorkspacePath,
  type ToolsConfig,
} from "./utils.js";

function buildWindowsLaunch(
  filePath: string,
  args: string[],
  dllMode?: "regsvr32" | "rundll32",
  dllEntry?: string,
): { command: string; args: string[] } {
  const ext = path.extname(filePath).toLowerCase();

  switch (ext) {
    case ".exe":
    case ".com":
      return { command: filePath, args };
    case ".dll":
      if (dllMode === "rundll32" || dllEntry) {
        const entry = dllEntry ?? args[0] ?? "DllRegisterServer";
        const rest = dllEntry ? args : args.slice(1);
        return {
          command: "rundll32.exe",
          args: [`${filePath},${entry}`, ...rest],
        };
      }
      return { command: "regsvr32.exe", args: ["/s", filePath, ...args] };
    case ".bat":
    case ".cmd":
      return { command: "cmd.exe", args: ["/c", filePath, ...args] };
    case ".ps1":
      return {
        command: "powershell.exe",
        args: [
          "-NoProfile",
          "-ExecutionPolicy",
          "Bypass",
          "-File",
          filePath,
          ...args,
        ],
      };
    case ".msi":
      return { command: "msiexec.exe", args: ["/i", filePath, ...args] };
    case ".vbs":
      return { command: "cscript.exe", args: ["//NoLogo", filePath, ...args] };
    case ".js":
      return { command: "node.exe", args: [filePath, ...args] };
    case ".py":
      return { command: "python", args: [filePath, ...args] };
    default:
      return { command: filePath, args };
  }
}

function buildUnixLaunch(
  filePath: string,
  args: string[],
): { command: string; args: string[] } {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".py") return { command: "python3", args: [filePath, ...args] };
  if (ext === ".js") return { command: "node", args: [filePath, ...args] };
  if (ext === ".sh") return { command: "sh", args: [filePath, ...args] };
  return { command: filePath, args };
}

async function runProcess(
  command: string,
  args: string[],
  cwd: string,
  timeoutMs: number,
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return new Promise((resolve, reject) => {
    const child: ChildProcess = spawn(command, args, {
      cwd,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
      shell: false,
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";

    child.stdout?.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr?.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      reject(new Error(`Process timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({
        stdout: stdout.slice(0, 100_000),
        stderr: stderr.slice(0, 100_000),
        exitCode: code ?? 1,
      });
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

export function createRunFileTool(config: ToolsConfig) {
  ensureWorkspaceExists(config.workspaceRoot);
  const timeoutMs = config.commandTimeoutMs ?? 120_000;
  const unrestricted = config.unrestricted !== false;

  return tool({
    name: "run_executable",
    description:
      "Run an executable file: .exe, .dll, .bat, .cmd, .ps1, .msi, .vbs, .js, .py, and more. " +
      (unrestricted
        ? "Accepts absolute paths anywhere on the system (e.g. C:\\Tools\\app.exe). "
        : "Path must be inside the workspace. ") +
      "For DLLs: default regsvr32 /s; set dll_mode=rundll32 and dll_entry=ExportName for rundll32.",
    inputSchema: z.object({
      path: z
        .string()
        .describe("Path to executable (.exe, .dll, .bat, .ps1, .msi, etc.)"),
      args: z
        .array(z.string())
        .optional()
        .describe("Arguments passed to the program"),
      cwd: z
        .string()
        .optional()
        .describe("Working directory (absolute or relative to workspace)"),
      dll_mode: z
        .enum(["regsvr32", "rundll32"])
        .optional()
        .describe("How to run .dll files (default: regsvr32)"),
      dll_entry: z
        .string()
        .optional()
        .describe("DLL export name for rundll32 (e.g. DllRegisterServer)"),
    }),
    execute: async ({ path: filePath, args = [], cwd, dll_mode, dll_entry }) => {
      const resolved = resolveWorkspacePath(config.workspaceRoot, filePath, {
        unrestricted,
      });

      try {
        await fs.access(resolved);
      } catch {
        throw new Error(`File not found: ${resolved}`);
      }

      const workDir = resolveWorkDir(config.workspaceRoot, cwd, unrestricted);
      const isWin = process.platform === "win32";

      const launch = isWin
        ? buildWindowsLaunch(resolved, args, dll_mode, dll_entry)
        : buildUnixLaunch(resolved, args);

      const result = await runProcess(
        launch.command,
        launch.args,
        workDir,
        timeoutMs,
      );

      return {
        file: resolved,
        launcher: launch.command,
        args: launch.args,
        cwd: workDir,
        exitCode: result.exitCode,
        stdout: result.stdout || "(empty)",
        stderr: result.stderr || "(empty)",
        success: result.exitCode === 0,
      };
    },
  });
}
