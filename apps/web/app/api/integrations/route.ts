import { config as loadDotenv } from "dotenv";
import path from "node:path";

loadDotenv({ path: path.resolve(process.cwd(), "../../.env") });
loadDotenv({ path: path.resolve(process.cwd(), ".env") });
loadDotenv();

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function projectPaths() {
  const monorepoRoot = path.resolve(process.cwd(), "../..");
  return {
    workspaceRoot: path.resolve(monorepoRoot, "workspace"),
    projectRoot: monorepoRoot,
  };
}

export async function GET(): Promise<Response> {
  const { ShadowAgent, loadConfig } = await import("@shadow-agent/core");
  const paths = projectPaths();

  let config;
  try {
    config = loadConfig({
      workspaceRoot: paths.workspaceRoot,
      projectRoot: paths.projectRoot,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Config error";
    return Response.json({ error: msg }, { status: 500 });
  }

  const agent = new ShadowAgent(config);
  try {
    const snapshot = await agent.getIntegrations();
    return Response.json(snapshot);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(request: Request): Promise<Response> {
  const { ShadowAgent, loadConfig } = await import("@shadow-agent/core");
  const paths = projectPaths();

  let body: {
    enabledMcpServers?: string[];
    enabledSkills?: string[];
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  let config;
  try {
    config = loadConfig({
      workspaceRoot: paths.workspaceRoot,
      projectRoot: paths.projectRoot,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Config error";
    return Response.json({ error: msg }, { status: 500 });
  }

  const agent = new ShadowAgent(config);
  try {
    const prefs = await agent.saveIntegrationsPreferences({
      enabledMcpServers: Array.isArray(body.enabledMcpServers)
        ? body.enabledMcpServers.filter((s): s is string => typeof s === "string")
        : [],
      enabledSkills: Array.isArray(body.enabledSkills)
        ? body.enabledSkills.filter((s): s is string => typeof s === "string")
        : [],
    });
    const snapshot = await agent.getIntegrations(prefs);
    return Response.json(snapshot);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: msg }, { status: 500 });
  }
}
