import { createFileTools } from "./file-tools.js";
import { createGitTools, createProjectTools } from "./project-tools.js";
import { createScaffoldTool } from "./scaffold-tool.js";
import { createSearchTools } from "./search-tools.js";
import { createRunFileTool } from "./run-file-tool.js";
import { createShellTool } from "./shell-tool.js";
import { createWebTools } from "./web-tools.js";
import type { ToolsConfig } from "./utils.js";

export { type ToolsConfig } from "./utils.js";
export { estimateToolDefinitionsChars } from "./context-estimate.js";

export function createShadowTools(config: ToolsConfig) {
  const fileTools = createFileTools(config);
  const searchTools = createSearchTools(config);
  const shellTool = createShellTool(config);
  const runFileTool = createRunFileTool(config);
  const scaffoldTool = createScaffoldTool(config);
  const webTools = createWebTools(config);
  const gitTools = createGitTools(config);
  const projectTools = createProjectTools(config);

  return [
    ...fileTools,
    ...searchTools,
    ...projectTools,
    ...webTools,
    ...gitTools,
    shellTool,
    runFileTool,
    scaffoldTool,
  ] as const;
}

export type ShadowTools = ReturnType<typeof createShadowTools>;
