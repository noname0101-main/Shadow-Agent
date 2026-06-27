import type { McpServerConfig } from "./types.js";

export type McpCatalogCategory =
  | "web"
  | "developer"
  | "database"
  | "productivity"
  | "cloud"
  | "browser"
  | "memory"
  | "demo";

export interface McpCatalogEntry {
  id: string;
  name: string;
  description: string;
  category: McpCatalogCategory;
  /** npm package — downloaded automatically via npx on first use */
  packageName: string;
  command: string;
  args: string[];
  /** Env vars read from process.env when connecting */
  requiredEnv?: string[];
  /** Shown in UI when API keys are needed */
  envHint?: string;
  /** Official MCP reference server */
  official?: boolean;
}

export const MCP_CATALOG_CATEGORIES: Record<
  McpCatalogCategory,
  { label: string; emoji: string }
> = {
  web: { label: "Web & Search", emoji: "🌐" },
  developer: { label: "Developer Tools", emoji: "🛠️" },
  database: { label: "Databases", emoji: "🗄️" },
  productivity: { label: "Productivity", emoji: "📋" },
  cloud: { label: "Cloud & APIs", emoji: "☁️" },
  browser: { label: "Browser & Automation", emoji: "🤖" },
  memory: { label: "Memory & AI", emoji: "🧠" },
  demo: { label: "Demo & Testing", emoji: "🧪" },
};

/** Curated MCP servers — all run via `npx -y` (no manual install). */
export const MCP_SERVER_CATALOG: McpCatalogEntry[] = [
  {
    id: "fetch",
    name: "Web Fetch",
    description: "Fetch and read web pages, APIs, and HTML content",
    category: "web",
    packageName: "@modelcontextprotocol/server-fetch",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-fetch"],
    official: true,
  },
  {
    id: "brave-search",
    name: "Brave Search",
    description: "Web search via Brave Search API",
    category: "web",
    packageName: "@modelcontextprotocol/server-brave-search",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-brave-search"],
    requiredEnv: ["BRAVE_API_KEY"],
    envHint: "Set BRAVE_API_KEY in .env",
    official: true,
  },
  {
    id: "exa",
    name: "Exa Search",
    description: "AI-native web search and crawling via Exa",
    category: "web",
    packageName: "exa-mcp-server",
    command: "npx",
    args: ["-y", "exa-mcp-server"],
    requiredEnv: ["EXA_API_KEY"],
    envHint: "Set EXA_API_KEY in .env",
  },
  {
    id: "filesystem",
    name: "Filesystem",
    description: "Read and write files in a sandboxed directory",
    category: "developer",
    packageName: "@modelcontextprotocol/server-filesystem",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-filesystem", "./workspace"],
    official: true,
  },
  {
    id: "github",
    name: "GitHub",
    description: "Repos, issues, PRs, and code search on GitHub",
    category: "developer",
    packageName: "@modelcontextprotocol/server-github",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-github"],
    requiredEnv: ["GITHUB_PERSONAL_ACCESS_TOKEN"],
    envHint: "Set GITHUB_PERSONAL_ACCESS_TOKEN in .env",
    official: true,
  },
  {
    id: "gitlab",
    name: "GitLab",
    description: "GitLab projects, issues, and merge requests",
    category: "developer",
    packageName: "@modelcontextprotocol/server-gitlab",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-gitlab"],
    requiredEnv: ["GITLAB_PERSONAL_ACCESS_TOKEN"],
    envHint: "Set GITLAB_PERSONAL_ACCESS_TOKEN in .env",
    official: true,
  },
  {
    id: "sentry",
    name: "Sentry",
    description: "Error tracking, issues, and releases in Sentry",
    category: "developer",
    packageName: "@modelcontextprotocol/server-sentry",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-sentry"],
    requiredEnv: ["SENTRY_AUTH_TOKEN"],
    envHint: "Set SENTRY_AUTH_TOKEN in .env",
    official: true,
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    description: "Query and inspect PostgreSQL databases",
    category: "database",
    packageName: "@modelcontextprotocol/server-postgres",
    command: "npx",
    args: [
      "-y",
      "@modelcontextprotocol/server-postgres",
      "postgresql://localhost/postgres",
    ],
    envHint: "Edit connection string in catalog or .mcp.json",
    official: true,
  },
  {
    id: "sqlite",
    name: "SQLite",
    description: "Query local SQLite database files",
    category: "database",
    packageName: "@modelcontextprotocol/server-sqlite",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-sqlite", "./workspace/data.db"],
    official: true,
  },
  {
    id: "redis",
    name: "Redis",
    description: "Read and write Redis keys and data structures",
    category: "database",
    packageName: "@modelcontextprotocol/server-redis",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-redis"],
    requiredEnv: ["REDIS_URL"],
    envHint: "Set REDIS_URL in .env (e.g. redis://localhost:6379)",
    official: true,
  },
  {
    id: "mongodb",
    name: "MongoDB",
    description: "Query and manage MongoDB collections",
    category: "database",
    packageName: "mongodb-mcp-server",
    command: "npx",
    args: ["-y", "mongodb-mcp-server"],
    requiredEnv: ["MONGODB_URI"],
    envHint: "Set MONGODB_URI in .env",
  },
  {
    id: "notion",
    name: "Notion",
    description: "Search, read, and update Notion pages and databases",
    category: "productivity",
    packageName: "@notionhq/notion-mcp-server",
    command: "npx",
    args: ["-y", "@notionhq/notion-mcp-server"],
    requiredEnv: ["NOTION_API_KEY"],
    envHint: "Set NOTION_API_KEY in .env",
  },
  {
    id: "slack",
    name: "Slack",
    description: "Send messages and interact with Slack workspaces",
    category: "productivity",
    packageName: "@modelcontextprotocol/server-slack",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-slack"],
    requiredEnv: ["SLACK_BOT_TOKEN", "SLACK_TEAM_ID"],
    envHint: "Set SLACK_BOT_TOKEN and SLACK_TEAM_ID in .env",
    official: true,
  },
  {
    id: "google-drive",
    name: "Google Drive",
    description: "Search and read files from Google Drive",
    category: "cloud",
    packageName: "@modelcontextprotocol/server-gdrive",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-gdrive"],
    official: true,
  },
  {
    id: "google-maps",
    name: "Google Maps",
    description: "Geocoding, places, and directions via Google Maps",
    category: "cloud",
    packageName: "@modelcontextprotocol/server-google-maps",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-google-maps"],
    requiredEnv: ["GOOGLE_MAPS_API_KEY"],
    envHint: "Set GOOGLE_MAPS_API_KEY in .env",
    official: true,
  },
  {
    id: "aws-kb",
    name: "AWS Knowledge Base",
    description: "Retrieve documents from Amazon Bedrock Knowledge Bases",
    category: "cloud",
    packageName: "@modelcontextprotocol/server-aws-kb-retrieval",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-aws-kb-retrieval"],
    requiredEnv: ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY"],
    envHint: "Set AWS credentials in .env",
    official: true,
  },
  {
    id: "supabase",
    name: "Supabase",
    description: "Query tables, run SQL, and manage Supabase projects",
    category: "cloud",
    packageName: "@supabase/mcp-server-supabase",
    command: "npx",
    args: ["-y", "@supabase/mcp-server-supabase"],
    requiredEnv: ["SUPABASE_ACCESS_TOKEN"],
    envHint: "Set SUPABASE_ACCESS_TOKEN in .env",
  },
  {
    id: "puppeteer",
    name: "Puppeteer",
    description: "Browser automation — navigate, screenshot, scrape pages",
    category: "browser",
    packageName: "@modelcontextprotocol/server-puppeteer",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-puppeteer"],
    official: true,
  },
  {
    id: "playwright",
    name: "Playwright",
    description: "Modern browser automation with Playwright",
    category: "browser",
    packageName: "@playwright/mcp",
    command: "npx",
    args: ["-y", "@playwright/mcp"],
  },
  {
    id: "memory",
    name: "Memory",
    description: "Persistent key-value memory across conversations",
    category: "memory",
    packageName: "@modelcontextprotocol/server-memory",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-memory"],
    official: true,
  },
  {
    id: "sequential-thinking",
    name: "Sequential Thinking",
    description: "Structured step-by-step reasoning for complex problems",
    category: "memory",
    packageName: "@modelcontextprotocol/server-sequential-thinking",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-sequential-thinking"],
    official: true,
  },
  {
    id: "everything",
    name: "Everything (Demo)",
    description: "Demo server showcasing all MCP protocol features",
    category: "demo",
    packageName: "@modelcontextprotocol/server-everything",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-everything"],
    official: true,
  },
  {
    id: "linear",
    name: "Linear",
    description: "Issues, projects, and teams in Linear",
    category: "productivity",
    packageName: "@linear/mcp-server",
    command: "npx",
    args: ["-y", "@linear/mcp-server"],
    requiredEnv: ["LINEAR_API_KEY"],
    envHint: "Set LINEAR_API_KEY in .env",
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Customers, payments, and subscriptions in Stripe",
    category: "cloud",
    packageName: "@stripe/mcp",
    command: "npx",
    args: ["-y", "@stripe/mcp"],
    requiredEnv: ["STRIPE_SECRET_KEY"],
    envHint: "Set STRIPE_SECRET_KEY in .env",
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    description: "Workers, KV, R2, and DNS via Cloudflare API",
    category: "cloud",
    packageName: "@cloudflare/mcp-server-cloudflare",
    command: "npx",
    args: ["-y", "@cloudflare/mcp-server-cloudflare"],
    requiredEnv: ["CLOUDFLARE_API_TOKEN"],
    envHint: "Set CLOUDFLARE_API_TOKEN in .env",
  },
  {
    id: "docker",
    name: "Docker",
    description: "Manage containers, images, and Docker environments",
    category: "developer",
    packageName: "@modelcontextprotocol/server-docker",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-docker"],
  },
  {
    id: "time",
    name: "Time",
    description: "Current time, timezones, and date conversions",
    category: "demo",
    packageName: "@modelcontextprotocol/server-time",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-time"],
    official: true,
  },
];

export function catalogEntryToConfig(entry: McpCatalogEntry): McpServerConfig {
  const env: Record<string, string> = {};
  if (entry.requiredEnv) {
    for (const key of entry.requiredEnv) {
      const value = process.env[key];
      if (value) env[key] = value;
    }
  }

  return {
    name: entry.name,
    command: entry.command,
    args: entry.args,
    ...(Object.keys(env).length > 0 ? { env } : {}),
  };
}

export function mergeMcpConfigs(
  catalog: McpCatalogEntry[],
  userServers: Record<string, McpServerConfig>,
): Record<string, McpServerConfig & { catalogId?: string }> {
  const merged: Record<string, McpServerConfig & { catalogId?: string }> = {};

  for (const entry of catalog) {
    merged[entry.id] = { ...catalogEntryToConfig(entry), catalogId: entry.id };
  }

  for (const [id, config] of Object.entries(userServers)) {
    merged[id] = { ...config };
  }

  return merged;
}

export function getCatalogEntry(id: string): McpCatalogEntry | undefined {
  return MCP_SERVER_CATALOG.find((e) => e.id === id);
}

export function catalogEntryMissingEnv(entry: McpCatalogEntry): string[] {
  if (!entry.requiredEnv?.length) return [];
  return entry.requiredEnv.filter((key) => !process.env[key]?.trim());
}
