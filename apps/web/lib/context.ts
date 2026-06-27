export type ContextItemType = "file" | "folder" | "codebase" | "web";

export interface ContextItem {
  id: string;
  type: ContextItemType;
  label: string;
  path?: string;
  url?: string;
}

export function formatContextForMessage(items: ContextItem[]): string {
  if (items.length === 0) return "";

  const lines = items.map((item) => {
    switch (item.type) {
      case "file":
        return `- File: \`${item.path}\` — use read_file to inspect`;
      case "folder":
        return `- Folder: \`${item.path}/\` — use list_directory, grep, glob_files`;
      case "codebase":
        return "- Codebase: full workspace — start with analyze_workspace, then read relevant files";
      case "web":
        return `- Web: ${item.url} — use web_fetch for up-to-date info`;
      default: {
        const _exhaustive: never = item.type;
        return String(_exhaustive);
      }
    }
  });

  return `\n\n---\nContext:\n${lines.join("\n")}`;
}
