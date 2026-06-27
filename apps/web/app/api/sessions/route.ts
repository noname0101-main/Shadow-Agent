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
  const sessionId = url.searchParams.get("id");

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
    if (sessionId) {
      const session = await agent.getSession(sessionId);
      if (!session) {
        return Response.json({ error: "Session not found" }, { status: 404 });
      }
      return Response.json({ session });
    }

    const sessions = await agent.listSessions();
    return Response.json({ sessions });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: msg }, { status: 500 });
  }
}
