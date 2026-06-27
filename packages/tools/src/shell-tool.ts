import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import { tool } from "@openrouter/agent";
import { z } from "zod";
import {
  ensureWorkspaceExists,
  validateCommand,
  resolveWorkDir,
  type ToolsConfig,
} from "./utils.js";

const DOCKER_IMAGE = process.env.DOCKER_SANDBOX_IMAGE ?? "node:22-bookworm-slim";

/**
 * Check whether Docker is available on the host for sandboxed execution.
 */
export async function isDockerAvailable(): Promise<boolean> {
  return new Promise((resolve) => {
    const child = spawn("docker", ["version", "--format", "{{.Server.Version}}"], {
      stdio: ["ignore", "ignore", "ignore"],
    });
    child.on("error", () => resolve(false));
    child.on("close", (code) => resolve(code === 0));
  });
}

/**
 * Run a command inside a Docker container with the workspace mounted read-write.
 */
export async function runInDocker(
  command: string,
  workDir: string,
  workspaceRoot: string,
  timeoutMs: number,
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  const containerWorkDir = "/workspace";
  const relativeCwd = path.relative(workspaceRoot, workDir).replace(/\\/g, "/");
  const dockerCwd =
    relativeCwd && relativeCwd !== "."
      ? `${containerWorkDir}/${relativeCwd}`
      : containerWorkDir;

  const shellCommand = `cd ${JSON.stringify(dockerCwd)} && ${command}`;

  return new Promise((resolve, reject) => {
    const args = [
      "run",
      "--rm",
      "--network",
      "none",
      "--memory",
      "512m",
      "--cpus",
      "1",
      "-v",
      `${path.resolve(workspaceRoot)}:${containerWorkDir}`,
      "-w",
      dockerCwd,
      DOCKER_IMAGE,
      "sh",
      "-c",
      shellCommand,
    ];

    const child: ChildProcess = spawn("docker", args, {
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

    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      reject(new Error(`Docker command timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({
        stdout: stdout.slice(0, 50_000),
        stderr: stderr.slice(0, 50_000),
        exitCode: code ?? 1,
      });
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

export function createShellTool(config: ToolsConfig) {
  ensureWorkspaceExists(config.workspaceRoot);
  const timeoutMs = config.commandTimeoutMs ?? 60_000;
  const unrestricted = config.unrestricted !== false;
  let dockerReady: boolean | undefined;

  return tool({
    name: "run_command",
    description:
      unrestricted
        ? "Run any shell command. cwd can be anywhere on the system (absolute path). " +
          "Use for npm, python, git, docker, .exe via cmd, PowerShell, rundll32, regsvr32, etc."
        : "Run a shell command in the workspace directory.",
    inputSchema: z.object({
      command: z.string().describe("Shell command to execute"),
      cwd: z
        .string()
        .optional()
        .describe(
          unrestricted
            ? "Working directory — absolute path or subdirectory within workspace"
            : "Optional subdirectory within workspace to run in",
        ),
    }),
    execute: async ({ command, cwd }) => {
      validateCommand(command);

      const workDir = resolveWorkDir(config.workspaceRoot, cwd, unrestricted);

      const useDocker = config.dockerSandbox === true && !unrestricted;
      if (useDocker) {
        if (dockerReady === undefined) {
          dockerReady = await isDockerAvailable();
        }
        if (dockerReady) {
          const result = await runInDocker(
            command,
            workDir,
            config.workspaceRoot,
            timeoutMs,
          );
          return {
            command,
            cwd: cwd ?? ".",
            exitCode: result.exitCode,
            stdout: result.stdout || "(empty)",
            stderr: result.stderr || "(empty)",
            success: result.exitCode === 0,
            sandbox: "docker",
          };
        }
      }

      const shell = process.platform === "win32" ? "powershell.exe" : "sh";
      const shellArgs =
        process.platform === "win32"
          ? ["-NoProfile", "-Command", command]
          : ["-c", command];

      const result = await new Promise<{
        stdout: string;
        stderr: string;
        exitCode: number;
      }>((resolve, reject) => {
        const child: ChildProcess = spawn(shell, shellArgs, {
          cwd: workDir,
          env: process.env,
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

        const timer = setTimeout(() => {
          child.kill("SIGTERM");
          reject(new Error(`Command timed out after ${timeoutMs}ms`));
        }, timeoutMs);

        child.on("close", (code) => {
          clearTimeout(timer);
          resolve({
            stdout: stdout.slice(0, 50_000),
            stderr: stderr.slice(0, 50_000),
            exitCode: code ?? 1,
          });
        });

        child.on("error", (err) => {
          clearTimeout(timer);
          reject(err);
        });
      });

      return {
        command,
        cwd: cwd ?? ".",
        exitCode: result.exitCode,
        stdout: result.stdout || "(empty)",
        stderr: result.stderr || "(empty)",
        success: result.exitCode === 0,
        sandbox: useDocker ? "host" : "host",
      };
    },
  });
}
