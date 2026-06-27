import fs from "node:fs/promises";
import path from "node:path";
import { config as loadDotenv } from "dotenv";

loadDotenv({ path: path.resolve(process.cwd(), "../../.env") });
loadDotenv();

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([
  ".txt", ".md", ".json", ".js", ".ts", ".tsx", ".jsx", ".py", ".html",
  ".css", ".csv", ".xml", ".yaml", ".yml", ".env", ".sql", ".sh", ".bat",
  ".ps1", ".go", ".rs", ".java", ".kt", ".rb", ".php", ".vue", ".svelte",
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".pdf", ".zip",
]);

function getWorkspaceRoot(): string {
  return path.resolve(process.cwd(), "../../workspace");
}

export async function POST(request: Request): Promise<Response> {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Invalid form data" }, { status: 400 });
  }

  const files = formData.getAll("files");
  if (files.length === 0) {
    return Response.json({ error: "No files provided" }, { status: 400 });
  }

  const workspaceRoot = getWorkspaceRoot();
  const uploadDir = path.join(workspaceRoot, "uploads");
  await fs.mkdir(uploadDir, { recursive: true });

  const uploaded: Array<{ path: string; name: string; size: number }> = [];

  for (const entry of files) {
    if (!(entry instanceof File)) continue;

    if (entry.size > MAX_FILE_SIZE) {
      return Response.json(
        { error: `File too large: ${entry.name} (max 10MB)` },
        { status: 400 },
      );
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (ext && !ALLOWED_EXTENSIONS.has(ext)) {
      return Response.json(
        { error: `File type not allowed: ${entry.name}` },
        { status: 400 },
      );
    }

    const safeName = entry.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storedName = `${Date.now()}-${safeName}`;
    const relativePath = `uploads/${storedName}`;
    const fullPath = path.join(workspaceRoot, relativePath);

    const buffer = Buffer.from(await entry.arrayBuffer());
    await fs.writeFile(fullPath, buffer);

    uploaded.push({
      path: relativePath,
      name: entry.name,
      size: entry.size,
    });
  }

  return Response.json({ files: uploaded });
}
