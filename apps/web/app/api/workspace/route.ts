import { config as loadDotenv } from "dotenv";
import fs from "node:fs/promises";
import path from "node:path";

loadDotenv({ path: path.resolve(process.cwd(), "../../.env") });
loadDotenv({ path: path.resolve(process.cwd(), ".env") });
loadDotenv();

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WORKSPACE_ROOT = path.resolve(process.cwd(), "../../workspace");
const IGNORED = new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  "build",
  "__pycache__",
  ".venv",
]);

function resolveSafe(relativePath: string): string | null {
  const resolved = path.resolve(WORKSPACE_ROOT, relativePath || ".");
  if (
    resolved !== WORKSPACE_ROOT &&
    !resolved.startsWith(WORKSPACE_ROOT + path.sep)
  ) {
    return null;
  }
  return resolved;
}

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const dirParam = searchParams.get("path") ?? ".";
  const resolved = resolveSafe(dirParam);

  if (!resolved) {
    return Response.json({ error: "Invalid path" }, { status: 400 });
  }

  try {
    const stat = await fs.stat(resolved);
    if (!stat.isDirectory()) {
      return Response.json({ error: "Not a directory" }, { status: 400 });
    }

    const entries = await fs.readdir(resolved, { withFileTypes: true });
    const items = entries
      .filter((entry) => !IGNORED.has(entry.name))
      .sort((a, b) => {
        if (a.isDirectory() && !b.isDirectory()) return -1;
        if (!a.isDirectory() && b.isDirectory()) return 1;
        return a.name.localeCompare(b.name);
      })
      .map((entry) => {
        const rel = path
          .relative(WORKSPACE_ROOT, path.join(resolved, entry.name))
          .replace(/\\/g, "/");
        return {
          name: entry.name,
          path: rel,
          type: entry.isDirectory() ? ("dir" as const) : ("file" as const),
        };
      });

    const relativeDir =
      dirParam === "." ? "" : dirParam.replace(/\\/g, "/");

    return Response.json({
      path: relativeDir,
      parent:
        relativeDir && relativeDir.includes("/")
          ? relativeDir.split("/").slice(0, -1).join("/")
          : relativeDir
            ? "."
            : null,
      items,
    });
  } catch {
    return Response.json({ error: "Path not found" }, { status: 404 });
  }
}
