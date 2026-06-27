import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  MCP_SERVER_CATALOG,
  getCatalogEntry,
  type McpCatalogEntry,
} from "./catalog.js";

export type McpInstallStatus = "installed" | "failed" | "not_installed";

export interface McpInstallRecord {
  packageName: string;
  status: McpInstallStatus;
  installedAt?: string;
  error?: string;
}

export interface McpInstallCacheFile {
  version: 1;
  packages: Record<string, McpInstallRecord>;
}

const CACHE_FILENAME = "mcp-installed.json";

export function getMcpInstallCachePath(homeDir?: string): string {
  const home = homeDir ?? os.homedir();
  return path.join(home, ".shadow-agent", CACHE_FILENAME);
}

export async function loadMcpInstallCache(
  homeDir?: string,
): Promise<McpInstallCacheFile> {
  const cachePath = getMcpInstallCachePath(homeDir);
  try {
    const raw = await fs.readFile(cachePath, "utf-8");
    const parsed = JSON.parse(raw) as McpInstallCacheFile;
    if (parsed.version === 1 && parsed.packages) return parsed;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
      // ignore corrupt cache
    }
  }
  return { version: 1, packages: {} };
}

export async function saveMcpInstallCache(
  cache: McpInstallCacheFile,
  homeDir?: string,
): Promise<void> {
  const cachePath = getMcpInstallCachePath(homeDir);
  await fs.mkdir(path.dirname(cachePath), { recursive: true });
  await fs.writeFile(cachePath, JSON.stringify(cache, null, 2), "utf-8");
}

/** Download npm package via npx without starting the MCP server process. */
export async function prefetchMcpPackage(
  packageName: string,
  timeoutMs = 120_000,
): Promise<{ ok: boolean; error?: string }> {
  return new Promise((resolve) => {
    const isWin = process.platform === "win32";
    const cmd = isWin ? "npx.cmd" : "npx";
    const args = ["-y", "-p", packageName, "node", "-e", "process.exit(0)"];

    const proc = spawn(cmd, args, {
      stdio: "ignore",
      shell: isWin,
      env: process.env,
    });

    const timer = setTimeout(() => {
      proc.kill();
      resolve({ ok: false, error: "Install timed out" });
    }, timeoutMs);

    proc.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve({ ok: true });
      else resolve({ ok: false, error: `Install failed (exit ${code ?? "unknown"})` });
    });

    proc.on("error", (err) => {
      clearTimeout(timer);
      resolve({ ok: false, error: err.message });
    });
  });
}

export interface PrefetchProgress {
  id: string;
  packageName: string;
  status: "installing" | "installed" | "failed" | "skipped";
  error?: string;
}

export interface PrefetchResult {
  installed: number;
  failed: number;
  skipped: number;
  progress: PrefetchProgress[];
}

async function runPool<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  let index = 0;

  async function worker(): Promise<void> {
    while (index < items.length) {
      const i = index++;
      const item = items[i]!;
      results[i] = await fn(item);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, () => worker()),
  );
  return results;
}

export async function prefetchCatalogPackages(options?: {
  serverIds?: string[];
  force?: boolean;
  concurrency?: number;
  onProgress?: (entry: PrefetchProgress) => void;
}): Promise<PrefetchResult> {
  const cache = await loadMcpInstallCache();
  const ids =
    options?.serverIds ??
    MCP_SERVER_CATALOG.map((entry) => entry.id);

  const entries: McpCatalogEntry[] = [];
  for (const id of ids) {
    const entry = getCatalogEntry(id);
    if (entry) entries.push(entry);
  }

  const progress: PrefetchProgress[] = [];
  let installed = 0;
  let failed = 0;
  let skipped = 0;

  const installOne = async (entry: McpCatalogEntry): Promise<void> => {
    const existing = cache.packages[entry.id];
    if (
      !options?.force &&
      existing?.status === "installed" &&
      existing.packageName === entry.packageName
    ) {
      skipped++;
      const item: PrefetchProgress = {
        id: entry.id,
        packageName: entry.packageName,
        status: "skipped",
      };
      progress.push(item);
      options?.onProgress?.(item);
      return;
    }

    const installing: PrefetchProgress = {
      id: entry.id,
      packageName: entry.packageName,
      status: "installing",
    };
    options?.onProgress?.(installing);

    const result = await prefetchMcpPackage(entry.packageName);

    if (result.ok) {
      installed++;
      cache.packages[entry.id] = {
        packageName: entry.packageName,
        status: "installed",
        installedAt: new Date().toISOString(),
      };
      const item: PrefetchProgress = {
        id: entry.id,
        packageName: entry.packageName,
        status: "installed",
      };
      progress.push(item);
      options?.onProgress?.(item);
    } else {
      failed++;
      cache.packages[entry.id] = {
        packageName: entry.packageName,
        status: "failed",
        error: result.error,
      };
      const item: PrefetchProgress = {
        id: entry.id,
        packageName: entry.packageName,
        status: "failed",
        error: result.error,
      };
      progress.push(item);
      options?.onProgress?.(item);
    }
  };

  await runPool(entries, options?.concurrency ?? 4, installOne);
  await saveMcpInstallCache(cache);

  return { installed, failed, skipped, progress };
}

export function getInstallStatusForServer(
  serverId: string,
  packageName: string | undefined,
  cache: McpInstallCacheFile,
): McpInstallStatus {
  if (!packageName) return "not_installed";
  const record = cache.packages[serverId];
  if (record?.status === "installed" && record.packageName === packageName) {
    return "installed";
  }
  if (record?.status === "failed") return "failed";
  return "not_installed";
}
