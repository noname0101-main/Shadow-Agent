import path from "node:path";

export interface Config {
  apiKey: string;
  model: string;
  workspaceRoot: string;
  maxSteps: number;
  sessionsDir: string;
  commandTimeoutMs?: number;
  /** Run shell commands inside an isolated Docker container when available. */
  dockerSandbox?: boolean;
  /** Project root for .mcp.json discovery (defaults to cwd). */
  projectRoot?: string;
  /** Optional extra skills directory. */
  skillsDir?: string;
  /** Allow absolute paths and run executables anywhere on the host. Default true. */
  unrestricted?: boolean;
}

export function loadConfig(overrides?: Partial<Config>): Config {
  const apiKey = overrides?.apiKey ?? process.env.OPENROUTER_API_KEY ?? "";
  if (!apiKey) {
    throw new Error(
      "OPENROUTER_API_KEY is required. Set it in .env or pass via config.",
    );
  }

  const cwd = process.cwd();
  const defaultWorkspace = path.resolve(cwd, "workspace");

  return {
    apiKey,
    model:
      overrides?.model ??
      process.env.DEFAULT_MODEL ??
      "anthropic/claude-opus-4.8",
    workspaceRoot:
      overrides?.workspaceRoot ??
      process.env.SHADOW_WORKSPACE ??
      defaultWorkspace,
    maxSteps:
      overrides?.maxSteps ??
      parseInt(process.env.MAX_AGENT_STEPS ?? "50", 10),
    commandTimeoutMs:
      overrides?.commandTimeoutMs ??
      parseInt(process.env.COMMAND_TIMEOUT_MS ?? "120000", 10),
    dockerSandbox:
      overrides?.dockerSandbox ??
      process.env.DOCKER_SANDBOX === "true",
    sessionsDir:
      overrides?.sessionsDir ??
      path.join(
        process.env.SHADOW_SESSIONS_DIR ??
          path.join(process.env.HOME ?? process.env.USERPROFILE ?? cwd, ".shadow-agent", "sessions"),
      ),
    projectRoot:
      overrides?.projectRoot ??
      process.env.SHADOW_PROJECT_ROOT ??
      cwd,
    skillsDir:
      overrides?.skillsDir ?? process.env.SHADOW_SKILLS_DIR ?? undefined,
    unrestricted:
      overrides?.unrestricted ??
      process.env.SHADOW_UNRESTRICTED !== "false",
  };
}
