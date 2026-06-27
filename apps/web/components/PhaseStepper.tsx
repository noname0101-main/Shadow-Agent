"use client";

import type { PhaseStatus, WorkflowPhase } from "@/lib/types";

export interface PhaseState {
  phase: WorkflowPhase;
  label: string;
  status: PhaseStatus | "pending";
  summary?: string;
}

interface PhaseStepperProps {
  phases: PhaseState[];
  currentStep?: { step: number; maxSteps: number; label?: string };
}

const PHASE_ORDER: WorkflowPhase[] = ["plan", "execute", "verify"];

export function PhaseStepper({ phases, currentStep }: PhaseStepperProps) {
  const ordered =
    phases.length > 0
      ? phases
      : PHASE_ORDER.map((phase) => ({
          phase,
          label:
            phase === "plan"
              ? "Plan"
              : phase === "execute"
                ? "Execute"
                : "Verify & test",
          status: "pending" as const,
        }));

  return (
    <div className="sa-phase-stepper">
      {ordered.map((p, i) => (
        <div
          key={p.phase}
          className={`sa-phase-item sa-phase-${p.status}`}
          title={"summary" in p ? p.summary : undefined}
        >
          <span className="sa-phase-dot">
            {p.status === "done" ? "✓" : p.status === "running" ? "●" : i + 1}
          </span>
          <span className="sa-phase-label">{p.label}</span>
          {p.status === "running" && currentStep && (
            <span className="sa-phase-step">
              Step {currentStep.step}/{currentStep.maxSteps}
              {currentStep.label ? ` · ${currentStep.label}` : ""}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
