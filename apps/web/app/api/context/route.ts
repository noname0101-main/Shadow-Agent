import { config as loadDotenv } from "dotenv";
import path from "node:path";

loadDotenv({ path: path.resolve(process.cwd(), "../../.env") });
loadDotenv({ path: path.resolve(process.cwd(), ".env") });
loadDotenv();

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const { ShadowAgent, loadConfig } = await import("@shadow-agent/core");

  const url = new URL(request.url);
  const sessionId = url.searchParams.get("sessionId") ?? undefined;
  const modelParam = url.searchParams.get("model");
  const routingModeParam = url.searchParams.get("routingMode");
  const pendingMessage = url.searchParams.get("pendingMessage") ?? undefined;
  const maxContextMode = url.searchParams.get("maxContextMode") === "true";
  const modeParam = url.searchParams.get("mode");
  const mode =
    modeParam && (modeParam === "agent" || modeParam === "plan" || modeParam === "ask")
      ? modeParam
      : undefined;

  const routingMode =
    routingModeParam === "auto" || routingModeParam === "manual"
      ? routingModeParam
      : modelParam && modelParam !== "__auto__"
        ? "manual"
        : "auto";

  const model =
    modelParam && modelParam !== "__auto__" ? modelParam : undefined;

  let config;
  try {
    config = loadConfig({
      workspaceRoot: path.resolve(process.cwd(), "../../workspace"),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Config error";
    return Response.json({ error: msg }, { status: 500 });
  }

  const agent = new ShadowAgent(config);

  try {
    const usage = await agent.getContextUsage({
      sessionId,
      model,
      routingMode,
      maxContextMode,
      pendingMessage,
      mode,
    });
    return Response.json(usage);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: msg }, { status: 500 });
  }
}
