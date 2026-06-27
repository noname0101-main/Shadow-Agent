import path from "node:path";
import fs from "node:fs";

export interface ToolsConfig {
  workspaceRoot: string;
  commandTimeoutMs?: number;
  /** When true, run shell commands inside an isolated Docker container. */
  dockerSandbox?: boolean;
  /** When true, allow absolute paths and run files anywhere on the host. Default: true. */
  unrestricted?: boolean;
}

export function resolveWorkspacePath(
  workspaceRoot: string,
  relativePath: string,
  options?: { unrestricted?: boolean },
): string {
  if (options?.unrestricted && path.isAbsolute(relativePath)) {
    return path.resolve(relativePath);
  }

  const normalized = relativePath.replace(/\\/g, "/").replace(/^\.\//, "");
  const resolved = path.resolve(workspaceRoot, normalized);
  const rootResolved = path.resolve(workspaceRoot);

  if (
    resolved !== rootResolved &&
    !resolved.startsWith(rootResolved + path.sep)
  ) {
    throw new Error(
      `Path "${relativePath}" is outside the workspace sandbox.`,
    );
  }

  return resolved;
}

export function resolveWorkDir(
  workspaceRoot: string,
  cwd: string | undefined,
  unrestricted?: boolean,
): string {
  if (!cwd || cwd === ".") return path.resolve(workspaceRoot);

  if (unrestricted && path.isAbsolute(cwd)) {
    return path.resolve(cwd);
  }

  const resolved = path.resolve(workspaceRoot, cwd);
  if (unrestricted) return resolved;

  const rootResolved = path.resolve(workspaceRoot);
  if (
    resolved !== rootResolved &&
    !resolved.startsWith(rootResolved + path.sep)
  ) {
    throw new Error("cwd must be within the workspace.");
  }
  return resolved;
}

export function ensureWorkspaceExists(workspaceRoot: string): void {
  fs.mkdirSync(workspaceRoot, { recursive: true });
}

export function validateCommand(_command: string): void {
  // Shadow Agent runs commands without artificial safety blocks.
}

export function formatWithLineNumbers(content: string, startLine = 1): string {
  return content
    .split("\n")
    .map((line, index) => {
      const num = String(startLine + index).padStart(4, " ");
      return `${num}| ${line}`;
    })
    .join("\n");
}

const TEXT_EXTENSIONS = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs",
  ".py", ".rb", ".go", ".rs", ".java", ".kt",
  ".html", ".css", ".scss", ".json", ".yaml", ".yml",
  ".md", ".txt", ".csv", ".xml", ".svg",
  ".env", ".toml", ".ini", ".cfg", ".sh", ".bat", ".ps1",
  ".sql", ".graphql", ".vue", ".svelte",
]);

export function isLikelyTextFile(filePath: string): boolean {
  const ext = path.extname(filePath).toLowerCase();
  if (TEXT_EXTENSIONS.has(ext)) return true;
  if (!ext) return true;
  return false;
}

export const EXECUTABLE_EXTENSIONS = new Set([
  ".exe",
  ".com",
  ".dll",
  ".bat",
  ".cmd",
  ".ps1",
  ".msi",
  ".vbs",
  ".js",
  ".py",
  ".sh",
  ".app",
]);
