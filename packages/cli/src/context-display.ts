import chalk from "chalk";

interface ContextDisplaySnapshot {
  totalTokens: number;
  baselineTokens?: number;
  maxTokens: number;
  percentFull: number;
  modelName?: string;
  model?: string;
  routingMode?: "auto" | "manual";
  maxContextMode?: boolean;
  segments: Array<{ label: string; tokens: number; color: string }>;
}

function formatCount(tokens: number): string {
  if (tokens >= 1000) return `${(tokens / 1000).toFixed(1)}K`;
  return String(tokens);
}

function formatMax(max: number): string {
  if (max >= 1_000_000) return `${max / 1_000_000}M`;
  if (max >= 1000) return `${max / 1000}K`;
  return String(max);
}

/** Render a compact one-line context summary for CLI. */
export function formatContextSummary(snapshot: ContextDisplaySnapshot): string {
  const model = snapshot.modelName ?? snapshot.model ?? "model";
  const window = formatMax(snapshot.maxTokens);
  return chalk.dim(
    `  Context: ${snapshot.percentFull}% · ${model} (${window}) · ${formatCount(snapshot.totalTokens)} used · baseline ${formatCount(snapshot.baselineTokens ?? 0)}`,
  );
}

/** Render a full context breakdown panel for CLI (matches web popover). */
export function printContextPanel(snapshot: ContextDisplaySnapshot): void {
  const barWidth = 32;
  const total = snapshot.totalTokens || 1;

  console.log(chalk.bold("\n  Context"));
  if (snapshot.modelName || snapshot.model) {
    console.log(
      chalk.dim(
        `  ${snapshot.modelName ?? snapshot.model}${snapshot.routingMode === "auto" ? " · Auto routing" : ""}${snapshot.maxContextMode ? " · Max context" : ""}`,
      ),
    );
  }
  console.log(
    chalk.dim(
      `  ${snapshot.percentFull}% Full · ${formatCount(snapshot.totalTokens)} / ${formatMax(snapshot.maxTokens)} Tokens`,
    ),
  );
  if (snapshot.baselineTokens != null) {
    console.log(
      chalk.dim(
        `  Baseline: ${formatCount(snapshot.baselineTokens)} (system + tools + workspace)`,
      ),
    );
  }
  console.log();

  let bar = "  ";
  for (const seg of snapshot.segments) {
    const width = Math.max(1, Math.round((seg.tokens / total) * barWidth));
    bar += colorizeBlock(seg.color, width);
  }
  console.log(bar);
  console.log();

  for (const seg of snapshot.segments) {
    const swatch = colorizeBlock(seg.color, 1);
    console.log(
      `  ${swatch} ${seg.label.padEnd(22)} ${chalk.dim(formatCount(seg.tokens).padStart(8))}`,
    );
  }
  console.log();
}

function colorizeBlock(hex: string, width: number): string {
  const block = "█".repeat(width);
  const ansi = hexToAnsi(hex);
  return `${ansi}${block}${chalk.reset("")}`;
}

function hexToAnsi(hex: string): string {
  const map: Record<string, (s: string) => string> = {
    "#737373": chalk.gray,
    "#8b5cf6": chalk.hex("#8b5cf6"),
    "#22c55e": chalk.green,
    "#2563eb": chalk.blue,
    "#ec4899": chalk.magenta,
  };
  const fn = map[hex] ?? chalk.white;
  return fn("");
}
