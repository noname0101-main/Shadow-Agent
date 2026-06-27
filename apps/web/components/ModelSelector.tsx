"use client";



import { useEffect, useRef, useState } from "react";

import {

  AVAILABLE_MODELS,

  AUTO_MODEL,

  AUTO_THINKING,

  THINKING_LEVELS,

} from "@/lib/models";



interface ModelSelectorProps {

  value: string;

  onChange: (modelId: string) => void;

  thinkingLevel: string;

  onThinkingLevelChange: (level: string) => void;

  maxContextMode: boolean;

  onMaxContextModeChange: (enabled: boolean) => void;

  disabled?: boolean;

  compact?: boolean;

  dropUp?: boolean;

}



export function ModelSelector({

  value,

  onChange,

  thinkingLevel,

  onThinkingLevelChange,

  maxContextMode,

  onMaxContextModeChange,

  disabled,

  compact = false,

  dropUp = false,

}: ModelSelectorProps) {

  const [open, setOpen] = useState(false);

  const ref = useRef<HTMLDivElement>(null);



  const isAuto = value === AUTO_MODEL;

  const selected = isAuto

    ? {

        id: AUTO_MODEL,

        name: "Auto",

        provider: "Router",

        description: "Best model per task",

      }

    : (AVAILABLE_MODELS.find((m) => m.id === value) ?? AVAILABLE_MODELS[0]!);



  const thinkingLabel =

    thinkingLevel === AUTO_THINKING

      ? "Auto"

      : (THINKING_LEVELS.find((t) => t.id === thinkingLevel)?.label ?? "Auto");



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

    <div

      className={`sa-model-selector ${compact ? "sa-model-selector-compact" : ""} ${dropUp ? "sa-model-selector-up" : ""}`}

      ref={ref}

    >

      <button

        type="button"

        className="sa-model-trigger"

        onClick={() => !disabled && setOpen(!open)}

        disabled={disabled}

        title={isAuto ? "Dynamic model routing enabled" : selected.description}

      >

        <span>

          {selected.name}

          {!isAuto && thinkingLevel !== AUTO_THINKING && (

            <span className="sa-model-thinking-badge">{thinkingLabel}</span>

          )}

        </span>

        <svg

          className={`sa-model-chevron ${open ? "sa-model-chevron-open" : ""}`}

          width="12"

          height="12"

          viewBox="0 0 24 24"

          fill="none"

          stroke="currentColor"

          strokeWidth="2.5"

        >

          <path d="M6 9l6 6 6-6" />

        </svg>

      </button>



      {open && (

        <div className="sa-model-dropdown">

          <div className="sa-model-section-label">Model</div>

          <button

            type="button"

            className={`sa-model-option ${isAuto ? "sa-model-option-active" : ""}`}

            onClick={() => {

              onChange(AUTO_MODEL);

              setOpen(false);

            }}

          >

            <span className="sa-model-option-name">

              Auto (recommended)

              {isAuto && <span className="sa-model-check">✓</span>}

            </span>

            <span className="sa-model-option-provider">Shadow Router</span>

            <span className="sa-model-option-desc">

              Picks the best model for each task automatically

            </span>

          </button>



          {AVAILABLE_MODELS.map((model) => (

            <button

              key={model.id}

              type="button"

              className={`sa-model-option ${model.id === value ? "sa-model-option-active" : ""}`}

              onClick={() => {

                onChange(model.id);

                setOpen(false);

              }}

            >

              <span className="sa-model-option-name">

                {model.name}

                {model.id === value && (

                  <span className="sa-model-check">✓</span>

                )}

              </span>

              <span className="sa-model-option-provider">{model.provider}</span>

              <span className="sa-model-option-desc">{model.description}</span>

            </button>

          ))}



          <div className="sa-model-divider" />



          <div className="sa-model-section-label">Thinking level</div>

          <button

            type="button"

            className={`sa-model-option sa-model-option-compact ${thinkingLevel === AUTO_THINKING ? "sa-model-option-active" : ""}`}

            onClick={() => onThinkingLevelChange(AUTO_THINKING)}

          >

            <span className="sa-model-option-name">

              Auto

              {thinkingLevel === AUTO_THINKING && (

                <span className="sa-model-check">✓</span>

              )}

            </span>

          </button>

          {THINKING_LEVELS.map((level) => (

            <button

              key={level.id}

              type="button"

              className={`sa-model-option sa-model-option-compact ${thinkingLevel === level.id ? "sa-model-option-active" : ""}`}

              onClick={() => onThinkingLevelChange(level.id)}

            >

              <span className="sa-model-option-name">

                {level.label}

                {thinkingLevel === level.id && (

                  <span className="sa-model-check">✓</span>

                )}

              </span>

              <span className="sa-model-option-desc">{level.description}</span>

            </button>

          ))}



          <div className="sa-model-divider" />



          <label className="sa-model-toggle">

            <input

              type="checkbox"

              checked={maxContextMode}

              onChange={(e) => onMaxContextModeChange(e.target.checked)}

            />

            <span>Max context mode (1M tokens)</span>

          </label>

        </div>

      )}

    </div>

  );

}


