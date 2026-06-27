"use client";

import { useState } from "react";
import type { ToolCall } from "@/lib/types";
import { IconCheck, IconChevronRight, IconGear, IconX } from "@/components/icons/Icons";

const TOOL_LABELS: Record<string, string> = {
  read_file: "Read file",
  write_file: "Write file",
  edit_file: "Edit file",
  delete_file: "Delete file",
  copy_file: "Copy file",
  list_directory: "List directory",
  grep: "Search code",
  glob_files: "Find files",
  run_command: "Run command",
  create_project: "Create project",
  web_fetch: "Fetch URL",
  analyze_workspace: "Analyze workspace",
  git_status: "Git status",
  git_diff: "Git diff",
  git_log: "Git log",
};

interface ToolCallPanelProps {
  toolCalls: ToolCall[];
}

export function ToolCallPanel({ toolCalls }: ToolCallPanelProps) {
  return (
    <div className="sa-tool-panel">
      {toolCalls.map((tc, i) => (
        <ToolCallItem key={`${tc.name}-${i}`} toolCall={tc} />
      ))}
    </div>
  );
}

function ToolCallItem({ toolCall }: { toolCall: ToolCall }) {
  const [expanded, setExpanded] = useState(false);
  const label = TOOL_LABELS[toolCall.name] ?? toolCall.name;
  const statusClass =
    toolCall.status === "done" ? "sa-tool-item-done" : "sa-tool-item-running";

  return (
    <div className={`sa-tool-item ${statusClass}`}>
      <button
        type="button"
        className="sa-tool-header"
        onClick={() => setExpanded(!expanded)}
      >
        <span className={`sa-tool-icon ${toolCall.status === "running" ? "sa-tool-icon-spin" : ""}`}>
          {toolCall.status === "running" ? (
            <IconGear size={14} />
          ) : toolCall.status === "done" ? (
            <IconCheck size={14} />
          ) : (
            <IconX size={14} />
          )}
        </span>
        <span className="sa-tool-label">{label}</span>
        <span className={`sa-tool-chevron ${expanded ? "sa-tool-chevron-open" : ""}`}>
          <IconChevronRight size={12} />
        </span>
      </button>
      {expanded && toolCall.args !== undefined && (
        <div className="sa-tool-body">
          {JSON.stringify(toolCall.args, null, 2)}
        </div>
      )}
    </div>
  );
}
