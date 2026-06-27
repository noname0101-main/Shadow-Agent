import { createShadowTools } from "./index.js";
import type { ToolsConfig } from "./utils.js";

/**
 * Estimate serialized tool-definition size sent to the model API.
 * Uses JSON length of each tool entry as a proxy for token count.
 * @param allowedNames If set, only count tools whose names are in the set.
 */
export function estimateToolDefinitionsChars(
  config: ToolsConfig,
  allowedNames?: Set<string>,
): number {
  const tools = createShadowTools(config);
  let chars = 0;

  for (const entry of tools) {
    if (allowedNames) {
      const name = (entry as { function?: { name?: string } }).function?.name;
      if (!name || !allowedNames.has(name)) continue;
    }
    try {
      chars += JSON.stringify(entry).length;
    } catch {
      chars += 600;
    }
  }

  return chars;
}
