"use client";

import { useState } from "react";
import type { SubagentRun } from "@/lib/types";

interface SubagentPanelProps {
  subagents: SubagentRun[];
}

export function SubagentPanel({ subagents }: SubagentPanelProps) {
  if (subagents.length === 0) return null;

  return (
    <div className="sa-subagent-panel">
      {subagents.map((s) => (
        <SubagentItem key={s.id} subagent={s} />
      ))}
    </div>
  );
}

function SubagentItem({ subagent }: { subagent: SubagentRun }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`sa-subagent-item sa-subagent-${subagent.status}`}>
      <button
        type="button"
        className="sa-subagent-header"
        onClick={() => setOpen(!open)}
      >
        <span className="sa-subagent-icon">
          {subagent.status === "running" ? "◌" : subagent.status === "done" ? "✓" : "!"}
        </span>
        <span className="sa-subagent-label">{subagent.label}</span>
        <span className="sa-subagent-chevron">{open ? "▾" : "▸"}</span>
      </button>
      {open && (
        <div className="sa-subagent-body">
          <p className="sa-subagent-task">{subagent.task}</p>
          {subagent.summary && (
            <pre className="sa-subagent-summary">{subagent.summary}</pre>
          )}
        </div>
      )}
    </div>
  );
}
