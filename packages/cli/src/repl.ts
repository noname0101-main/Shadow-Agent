import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import chalk from "chalk";
import type { ShadowAgent, AgentMode } from "@shadow-agent/core";
import { formatContextSummary, printContextPanel } from "./context-display.js";

export async function runRepl(
  agent: ShadowAgent,
  initialSessionId?: string,
  mode: AgentMode = "agent",
): Promise<void> {
  const rl = readline.createInterface({ input, output });
  let sessionId = initialSessionId;

  console.log(
    chalk.dim('  Type "exit" or "quit" to leave. Type "context" for token breakdown. Type "integrations" or "install-mcp".\n'),
  );

  try {
    const baseline = await agent.getContextUsage({ sessionId, mode });
    console.log(formatContextSummary(baseline));
    console.log(
      chalk.dim(
        `  ${baseline.modelName} · ${baseline.maxTokens >= 1_000_000 ? "1M" : `${baseline.maxTokens / 1000}K`} context window\n`,
      ),
    );
  } catch {
    // Non-fatal if context estimate fails
  }

  while (true) {
    const userInput = await rl.question(chalk.green("You › "));

    if (!userInput.trim()) {
      continue;
    }

    const command = userInput.trim().toLowerCase();

    if (["exit", "quit"].includes(command)) {
      console.log(chalk.cyan("\n  Shadow Agent signing off.\n"));
      rl.close();
      break;
    }

    if (command === "context") {
      try {
        const snapshot = await agent.getContextUsage({ sessionId, mode });
        printContextPanel(snapshot);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(chalk.red(`\n  Error: ${message}\n`));
      }
      continue;
    }

    if (command === "integrations") {
      try {
        const snapshot = await agent.getIntegrations();
        console.log(chalk.bold("\n  Integrations\n"));
        if (snapshot.mcpConfigPath) {
          console.log(chalk.dim(`  MCP config: ${snapshot.mcpConfigPath}`));
        }
        console.log(chalk.cyan(`  MCP servers (${snapshot.mcpServers.length})`));
        for (const server of snapshot.mcpServers) {
          const on = snapshot.preferences.enabledMcpServers.includes(server.id);
          const install = server.installStatus ?? "not_installed";
          console.log(
            `    ${on ? chalk.green("●") : chalk.dim("○")} ${server.name} — ${server.toolCount} tools (${server.status}) [${install}]`,
          );
        }
        console.log(chalk.cyan(`\n  Skills (${snapshot.skills.length})`));
        for (const skill of snapshot.skills) {
          const on = snapshot.preferences.enabledSkills.includes(skill.id);
          console.log(
            `    ${on ? chalk.green("●") : chalk.dim("○")} ${skill.name} [${skill.source}]`,
          );
        }
        console.log(chalk.dim('\n  Type "install-mcp" to download all catalog packages without enabling.\n'));
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(chalk.red(`\n  Error: ${message}\n`));
      }
      continue;
    }

    if (command === "install-mcp") {
      try {
        console.log(chalk.dim("\n  Downloading MCP catalog packages (npx, no activation)…\n"));
        const result = await agent.installMcpCatalog();
        console.log(
          chalk.green(
            `  Done: ${result.installed} installed, ${result.skipped} cached, ${result.failed} failed\n`,
          ),
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(chalk.red(`\n  Error: ${message}\n`));
      }
      continue;
    }

    process.stdout.write(chalk.cyan("Shadow Agent › "));

    let toolActive = false;

    try {
      const result = await agent.chat(userInput, {
        sessionId,
        mode,
        onEvent: (event) => {
          switch (event.type) {
            case "text":
              if (toolActive) {
                process.stdout.write("\n" + chalk.cyan("Shadow Agent › "));
                toolActive = false;
              }
              process.stdout.write(event.delta);
              break;
            case "tool_start":
              toolActive = true;
              process.stdout.write(
                chalk.yellow(`\n  ⚙ ${event.name}...\n`),
              );
              break;
            case "tool_end":
              process.stdout.write(chalk.dim(`  ✓ ${event.name}\n`));
              break;
            case "phase_start":
              process.stdout.write(
                chalk.magenta(
                  `\n  ▶ Phase ${event.index}/${event.total}: ${event.label}\n`,
                ),
              );
              break;
            case "phase_end":
              process.stdout.write(
                chalk.dim(`  ✓ Phase ${event.phase} (${event.status})\n`),
              );
              break;
            case "subagent_start":
              process.stdout.write(
                chalk.cyan(`\n  ◌ Subagent: ${event.label}\n`),
              );
              break;
            case "subagent_end":
              process.stdout.write(
                chalk.dim(`  ✓ Subagent done\n`),
              );
              break;
            case "status":
              process.stdout.write(
                chalk.dim(`  · ${event.message}\n`),
              );
              break;
            case "step":
              process.stdout.write(
                chalk.dim(
                  `\r  Step ${event.step}/${event.maxSteps}${event.label ? ` · ${event.label}` : ""}   `,
                ),
              );
              break;
            case "routing":
              process.stdout.write(
                chalk.dim(
                  `\n  ⟡ Routing: ${event.model} (${event.thinkingLevel})\n`,
                ),
              );
              break;
            case "context_usage":
              console.log(formatContextSummary(event));
              break;
            case "fallback":
              process.stdout.write(
                chalk.yellow(
                  `\n  ↪ Fallback: ${event.fromModel} → ${event.toModel}\n`,
                ),
              );
              break;
            case "reasoning":
              break;
            case "error":
              console.error(chalk.red(`\n  Error: ${event.message}`));
              break;
            case "done":
              process.stdout.write("\n\n");
              break;
            default: {
              const _exhaustive: never = event;
              void _exhaustive;
            }
          }
        },
      });

      sessionId = result.sessionId;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(chalk.red(`\n  Error: ${message}\n`));
    }
  }
}
