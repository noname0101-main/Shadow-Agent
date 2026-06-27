import fs from "node:fs/promises";
import path from "node:path";
import type { SkillDefinition } from "../integrations/types.js";

const SKILL_FILENAME = "SKILL.md";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
}

function parseFrontmatter(raw: string): {
  meta: Record<string, string>;
  body: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };

  const meta: Record<string, string> = {};
  for (const line of match[1]!.split("\n")) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (key) meta[key] = value;
  }
  return { meta, body: match[2]!.trim() };
}

function inferNameFromBody(body: string, fallback: string): string {
  const heading = body.match(/^#\s+(.+)$/m);
  return heading?.[1]?.trim() ?? fallback;
}

function inferDescription(body: string, meta: Record<string, string>): string {
  if (meta.description) return meta.description;
  const lines = body.split("\n").map((l) => l.trim());
  for (const line of lines) {
    if (!line || line.startsWith("#")) continue;
    return line.slice(0, 200);
  }
  return "No description";
}

const SKIP_SKILL_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  "cache",
]);

async function collectSkillFiles(dir: string, depth = 0): Promise<string[]> {
  if (depth > 6) return [];

  const results: string[] = [];
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return results;
  }

  for (const entry of entries) {
    if (SKIP_SKILL_DIRS.has(entry.name)) continue;

    const full = path.join(dir, entry.name);
    if (entry.isFile() && entry.name === SKILL_FILENAME) {
      results.push(full);
    } else if (entry.isDirectory() && !entry.name.startsWith(".")) {
      const nested = path.join(full, SKILL_FILENAME);
      try {
        await fs.access(nested);
        results.push(nested);
      } catch {
        results.push(...(await collectSkillFiles(full, depth + 1)));
      }
    } else if (entry.isDirectory() && entry.name.startsWith(".")) {
      // Allow known skill roots like .shadow/skills
      if (entry.name === ".shadow" || entry.name === "skills") {
        results.push(...(await collectSkillFiles(full, depth + 1)));
      }
    }
  }
  return results;
}

function sourceFromPath(skillPath: string, searchPaths: string[]): SkillDefinition["source"] {
  const normalized = skillPath.replace(/\\/g, "/");
  if (normalized.includes("/.cursor/skills")) return "cursor";
  if (normalized.includes("/.shadow-agent/skills")) return "shadow";
  if (normalized.includes("/.shadow/skills")) return "workspace";
  if (normalized.includes("/.claude/skills")) return "custom";
  const idx = searchPaths.findIndex((p) => skillPath.startsWith(p));
  if (idx === 0) return "custom";
  if (idx === 1) return "shadow";
  if (idx === 2) return "workspace";
  return "custom";
}

export async function discoverSkills(searchPaths: string[]): Promise<SkillDefinition[]> {
  const files = new Set<string>();
  for (const dir of searchPaths) {
    const found = await collectSkillFiles(dir);
    for (const f of found) files.add(path.resolve(f));
  }

  const skills: SkillDefinition[] = [];
  for (const skillPath of files) {
    try {
      const raw = await fs.readFile(skillPath, "utf-8");
      const { meta, body } = parseFrontmatter(raw);
      const dirName = path.basename(path.dirname(skillPath));
      const name = meta.name ?? inferNameFromBody(body, dirName);
      const id = slugify(meta.name ?? dirName ?? path.basename(skillPath, ".md"));

      skills.push({
        id,
        name,
        description: inferDescription(body, meta),
        path: skillPath,
        source: sourceFromPath(skillPath, searchPaths),
        content: body,
      });
    } catch {
      // skip unreadable skills
    }
  }

  const byId = new Map<string, SkillDefinition>();
  for (const skill of skills) {
    if (!byId.has(skill.id)) byId.set(skill.id, skill);
  }
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function formatSkillsForPrompt(skills: SkillDefinition[]): string {
  if (skills.length === 0) return "";

  const blocks = skills.map(
    (s) => `### Skill: ${s.name}\n${s.description ? `${s.description}\n\n` : ""}${s.content}`,
  );

  return `\n\n## Active skills\nThe following skills are enabled. Follow their instructions when relevant:\n\n${blocks.join("\n\n---\n\n")}`;
}
