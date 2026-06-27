import { tool } from "@openrouter/agent";
import { z } from "zod";

export interface SubagentRequest {
  task: string;
  label?: string;
  scope?: "readonly" | "full";
}

export type SubagentRunner = (request: SubagentRequest) => Promise<string>;

export function createSpawnSubagentTool(run: SubagentRunner) {
  return tool({
    name: "spawn_subagent",
    description:
      "Spawn a focused subagent to handle a subtask in parallel. Use for independent work: research a module, implement one feature, run an isolated refactor. readonly = scout only; full = can edit files and run commands.",
    inputSchema: z.object({
      task: z.string().describe("Clear, self-contained task for the subagent"),
      label: z
        .string()
        .optional()
        .describe("Short label shown in UI, e.g. 'Auth module'"),
      scope: z
        .enum(["readonly", "full"])
        .optional()
        .describe("readonly = read/grep only; full = full agent tools (default full)"),
    }),
    execute: async ({ task, label, scope }) => {
      return run({ task, label, scope: scope ?? "full" });
    },
  });
}
