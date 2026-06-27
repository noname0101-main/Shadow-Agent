#!/usr/bin/env node
import { config as loadDotenv } from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Command } from "commander";
import chalk from "chalk";
import { ShadowAgent, loadConfig, isValidAgentMode, type AgentMode } from "@shadow-agent/core";
import { formatContextSummary } from "./context-display.js";
import { runRepl } from "./repl.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnv = path.resolve(__dirname, "../../../.env");
loadDotenv({ path: rootEnv });
loadDotenv();

const program = new Command();

program
  .name("shadow-agent")
  .description("Shadow Agent — Full ChatBot/Coding Agent")
  .version("1.0.0")
  .option("-m, --model <model>", "Model ID")
  .option("--mode <mode>", "Mode: agent, plan, or ask", "agent")
  .option("-w, --workspace <path>", "Workspace directory")
  .option("-s, --session <id>", "Resume session by ID")
  .argument("[prompt...]", "Single-shot prompt (omit for interactive mode)")
  .action(async (promptParts: string[], opts) => {
    try {
      const prompt = promptParts.length > 0 ? promptParts.join(" ") : undefined;
      const mode: AgentMode =
        opts.mode && isValidAgentMode(opts.mode) ? opts.mode : "agent";
      const config = loadConfig({
        model: opts.model,
        workspaceRoot: opts.workspace
          ? path.resolve(opts.workspace)
          : undefined,
      });

      const agent = new ShadowAgent(config);

      console.log(chalk.bold.cyan("\n  Shadow Agent\n"));
      console.log(chalk.dim(`  Model: ${config.model}`));
      console.log(chalk.dim(`  Mode: ${mode}`));
      console.log(chalk.dim(`  Workspace: ${config.workspaceRoot}\n`));

      if (prompt) {
        await runSingleShot(agent, prompt, opts.session, mode);
      } else {
        await runRepl(agent, opts.session, mode);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(chalk.red(`Error: ${message}`));
      process.exit(1);
    }
  });

async function runSingleShot(
  agent: ShadowAgent,
  prompt: string,
  sessionId?: string,
  mode: AgentMode = "agent",
): Promise<void> {
  let toolActive = false;

  const result = await agent.chat(prompt, {
    sessionId,
    mode,
    onEvent: (event) => {
      switch (event.type) {
        case "text":
          if (toolActive) {
            process.stdout.write("\n");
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
          process.stdout.write(
            chalk.dim(`  ✓ ${event.name}\n`),
          );
          break;
        case "routing":
          process.stdout.write(
            chalk.dim(`\n  ⟡ Routing: ${event.model} (${event.thinkingLevel})\n`),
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
          process.stdout.write(chalk.dim(`  ✓ Subagent done\n`));
          break;
        case "status":
          process.stdout.write(chalk.dim(`  · ${event.message}\n`));
          break;
        case "step":
          break;
        case "reasoning":
          break;
        case "error":
          console.error(chalk.red(`\n  Error: ${event.message}`));
          break;
        case "done":
          if (!toolActive) {
            process.stdout.write("\n");
          }
          break;
        default: {
          const _exhaustive: never = event;
          void _exhaustive;
        }
      }
    },
  });

  console.log(chalk.dim(`\n  Session: ${result.sessionId}`));
}

program.parse();
