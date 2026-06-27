import fs from "node:fs/promises";
import path from "node:path";

export async function buildWorkspaceContext(workspaceRoot: string): Promise<string> {
  try {
    await fs.access(workspaceRoot);
  } catch {
    return "Workspace: empty (not yet created)";
  }

  const entries = await fs.readdir(workspaceRoot, { withFileTypes: true });
  const projects: string[] = [];
  const topLevel: string[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    topLevel.push(entry.isDirectory() ? `${entry.name}/` : entry.name);

    if (entry.isDirectory()) {
      const projPath = path.join(workspaceRoot, entry.name);
      const stack = await detectStack(projPath);
      if (stack) {
        projects.push(`- ${entry.name}/ (${stack})`);
      }
    }
  }

  const lines = [
    `Top-level: ${topLevel.length ? topLevel.join(", ") : "(empty)"}`,
  ];
  if (projects.length) {
    lines.push("Projects detected:", ...projects);
  }
  lines.push("Uploads: workspace/uploads/");

  return lines.join("\n");
}

async function detectStack(dir: string): Promise<string | null> {
  const markers: Array<[string, string]> = [
    ["package.json", "Node.js"],
    ["requirements.txt", "Python"],
    ["pyproject.toml", "Python"],
    ["Cargo.toml", "Rust"],
    ["go.mod", "Go"],
    ["index.html", "HTML/Web"],
  ];

  for (const [file, stack] of markers) {
    try {
      await fs.access(path.join(dir, file));
      if (file === "package.json") {
        const raw = await fs.readFile(path.join(dir, file), "utf-8");
        const pkg = JSON.parse(raw) as { dependencies?: Record<string, string> };
        const deps = pkg.dependencies ?? {};
        if (deps.next) return "Next.js";
        if (deps.react) return "React";
        if (deps.express) return "Express";
        return "Node.js";
      }
      return stack;
    } catch {
      // not found
    }
  }
  return null;
}
