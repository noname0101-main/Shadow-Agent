"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AUTO_MODEL } from "@/lib/models";
import type { AgentMode } from "@/lib/modes";
import type { ContextUsageSnapshot } from "@/lib/context-types";

interface ContextPanelProps {
  sessionId?: string;
  model: string;
  mode: AgentMode;
  maxContextMode: boolean;
  pendingMessage?: string;
  liveSnapshot?: ContextUsageSnapshot | null;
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

export function ContextPanel({
  sessionId,
  model,
  mode,
  maxContextMode,
  pendingMessage,
  liveSnapshot,
}: ContextPanelProps) {
  const [open, setOpen] = useState(false);
  const [snapshot, setSnapshot] = useState<ContextUsageSnapshot | null>(
    liveSnapshot ?? null,
  );
  const [loading, setLoading] = useState(!liveSnapshot);
  const ref = useRef<HTMLDivElement>(null);

  const fetchUsage = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (sessionId) params.set("sessionId", sessionId);
      params.set("routingMode", model === AUTO_MODEL ? "auto" : "manual");
      params.set("mode", mode);
      if (model && model !== AUTO_MODEL) params.set("model", model);
      if (maxContextMode) params.set("maxContextMode", "true");
      if (pendingMessage?.trim()) params.set("pendingMessage", pendingMessage);

      const res = await fetch(`/api/context?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load context usage");
      const data = (await res.json()) as ContextUsageSnapshot;
      setSnapshot(data);
    } catch {
      // Keep previous snapshot on error
    } finally {
      setLoading(false);
    }
  }, [sessionId, model, mode, maxContextMode, pendingMessage]);

  useEffect(() => {
    if (liveSnapshot) setSnapshot(liveSnapshot);
  }, [liveSnapshot]);

  useEffect(() => {
    void fetchUsage();
  }, [fetchUsage]);

  useEffect(() => {
    if (!open) return;

    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) void fetchUsage();
      return next;
    });
  };

  const display = snapshot;
  const percent = display?.percentFull ?? 0;

  return (
    <div className="sa-context-panel" ref={ref}>
      <button
        type="button"
        className="sa-context-trigger"
        onClick={handleToggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={
          display
            ? `${display.modelName} · ${formatMax(display.maxTokens)} context`
            : "Context window usage"
        }
      >
        <span
          className="sa-context-ring"
          style={{ "--pct": `${percent}%` } as React.CSSProperties}
        >
          <svg viewBox="0 0 36 36" aria-hidden>
            <circle className="sa-context-ring-bg" cx="18" cy="18" r="15.5" />
            <circle
              className="sa-context-ring-fill"
              cx="18"
              cy="18"
              r="15.5"
              strokeDasharray={`${percent} 100`}
            />
          </svg>
        </span>
        <span className="sa-context-trigger-label">
          {loading && !display ? "…" : `${percent}%`}
        </span>
      </button>

      {open && (
        <div className="sa-context-popover" role="dialog" aria-label="Context">
          <div className="sa-context-popover-header">
            <h3>Context</h3>
            <button
              type="button"
              className="sa-context-close"
              onClick={() => setOpen(false)}
              aria-label="Close"
            >
              ×
            </button>
          </div>

          {display ? (
            <>
              <div className="sa-context-model">
                <span className="sa-context-model-name">{display.modelName}</span>
                <span className="sa-context-model-meta">
                  {display.routingMode === "auto" ? "Auto routing · " : ""}
                  {formatMax(display.maxTokens)} window
                  {display.maxContextMode ? " · Max context" : ""}
                </span>
              </div>

              <div className="sa-context-summary">
                <span>{display.percentFull}% Full</span>
                <span>
                  {formatCount(display.totalTokens)} / {formatMax(display.maxTokens)} Tokens
                </span>
              </div>

              <p className="sa-context-baseline-note">
                Baseline: {formatCount(display.baselineTokens)} tokens
                (system + tools + workspace)
              </p>

              <div className="sa-context-bar" aria-hidden>
                {display.segments
                  .filter((seg) => seg.tokens > 0)
                  .map((seg) => (
                    <div
                      key={seg.id}
                      className="sa-context-bar-segment"
                      style={{
                        flex: seg.tokens,
                        backgroundColor: seg.color,
                      }}
                      title={`${seg.label}: ${formatCount(seg.tokens)}`}
                    />
                  ))}
              </div>

              <ul className="sa-context-list">
                {display.segments.map((seg) => (
                  <li key={seg.id}>
                    <span
                      className="sa-context-swatch"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="sa-context-label">{seg.label}</span>
                    <span className="sa-context-tokens">{formatCount(seg.tokens)}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="sa-context-empty">
              {loading ? "Loading context…" : "Could not load context usage."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
