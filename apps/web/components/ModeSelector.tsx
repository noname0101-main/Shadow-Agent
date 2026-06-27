"use client";

import { useEffect, useRef, useState } from "react";
import {
  AGENT_MODE_OPTIONS,
  DEFAULT_MODE,
  type AgentMode,
} from "@/lib/modes";
import { IconAgent, IconBrain, IconChat, IconLayers } from "@/components/icons/Icons";

const MODE_ICONS: Record<AgentMode, typeof IconAgent> = {
  agent: IconAgent,
  workflow: IconLayers,
  plan: IconBrain,
  ask: IconChat,
};

interface ModeSelectorProps {
  value: AgentMode;
  onChange: (mode: AgentMode) => void;
  disabled?: boolean;
}

export function ModeSelector({ value, onChange, disabled }: ModeSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected =
    AGENT_MODE_OPTIONS.find((m) => m.id === value) ??
    AGENT_MODE_OPTIONS.find((m) => m.id === DEFAULT_MODE)!;

  const Icon = MODE_ICONS[selected.id];

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="sa-mode-selector" ref={ref}>
      <button
        type="button"
        className={`sa-mode-trigger sa-mode-trigger-${selected.id}`}
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        title={selected.description}
      >
        <Icon size={14} />
        <span>{selected.label}</span>
        <svg
          className={`sa-mode-chevron ${open ? "sa-mode-chevron-open" : ""}`}
          width="10"
          height="10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="sa-mode-dropdown">
          {AGENT_MODE_OPTIONS.map((mode) => {
            const ModeIcon = MODE_ICONS[mode.id];
            return (
              <button
                key={mode.id}
                type="button"
                className={`sa-mode-option ${mode.id === value ? "sa-mode-option-active" : ""}`}
                onClick={() => {
                  onChange(mode.id);
                  setOpen(false);
                }}
              >
                <span className="sa-mode-option-icon">
                  <ModeIcon size={16} />
                </span>
                <span className="sa-mode-option-text">
                  <span className="sa-mode-option-name">
                    {mode.label}
                    {mode.id === value && (
                      <span className="sa-mode-check">✓</span>
                    )}
                  </span>
                  <span className="sa-mode-option-desc">{mode.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
