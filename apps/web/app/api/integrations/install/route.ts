import { config as loadDotenv } from "dotenv";
import path from "node:path";

loadDotenv({ path: path.resolve(process.cwd(), "../../.env") });
loadDotenv({ path: path.resolve(process.cwd(), ".env") });
loadDotenv();

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

function projectPaths() {
  const monorepoRoot = path.resolve(process.cwd(), "../..");
  return {
    workspaceRoot: path.resolve(monorepoRoot, "workspace"),
    projectRoot: monorepoRoot,
  };
}

export async function POST(request: Request): Promise<Response> {
  const { ShadowAgent, loadConfig } = await import("@shadow-agent/core");
  const paths = projectPaths();

  let body: { serverIds?: string[]; force?: boolean };
  try {
    body = await request.json();
  } catch {
    body = {};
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
    const result = await agent.installMcpCatalog({
      serverIds: Array.isArray(body.serverIds)
        ? body.serverIds.filter((s): s is string => typeof s === "string")
        : undefined,
      force: body.force === true,
    });
    const snapshot = await agent.getIntegrations();
    return Response.json({ ...result, snapshot });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: msg }, { status: 500 });
  }
}
