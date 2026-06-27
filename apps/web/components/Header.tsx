"use client";

import { ContextPanel } from "@/components/ContextPanel";
import type { ContextUsageSnapshot } from "@/lib/context-types";

import type { AgentMode } from "@/lib/modes";

interface HeaderProps {
  title: string;
  sessionId?: string;
  model: string;
  mode: AgentMode;
  maxContextMode: boolean;
  contextSnapshot?: ContextUsageSnapshot | null;
}

export function Header({
  title,
  sessionId,
  model,
  mode,
  maxContextMode,
  contextSnapshot,
}: HeaderProps) {
  return (
    <header className="sa-header">
      <span className="sa-header-title">{title}</span>
      <ContextPanel
        sessionId={sessionId}
        model={model}
        mode={mode}
        maxContextMode={maxContextMode}
        liveSnapshot={contextSnapshot}
      />
    </header>
  );
}
