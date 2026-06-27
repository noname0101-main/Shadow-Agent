"use client";

import { ShadowLogo } from "@/components/ShadowLogo";
const SUGGESTIONS = [
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" />
      </svg>
    ),
    title: "Full-stack app",
    desc: "React, API, or FastAPI backend",
    prompt: "Build a full-stack todo app with React frontend and Express API",
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="6" width="20" height="12" rx="2" />
        <path d="M6 12h4M8 10v4M15 11h.01M18 13h.01" />
      </svg>
    ),
    title: "Build a game",
    desc: "HTML5 canvas games",
    prompt: "Build a polished snake game with score and game over screen",
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
        <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
      </svg>
    ),
    title: "Debug & refactor",
    desc: "Analyze and fix existing code",
    prompt: "Analyze my workspace and improve the code quality",
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
      </svg>
    ),
    title: "Research & build",
    desc: "Fetch docs and implement",
    prompt: "Research the FastAPI docs and build a REST API with CRUD for notes",
  },
];

interface WelcomeScreenProps {
  onSelect: (prompt: string) => void;
}

export function WelcomeScreen({ onSelect }: WelcomeScreenProps) {
  return (
    <div className="sa-welcome">
      <div className="sa-welcome-icon">
        <ShadowLogo size={48} />
      </div>
      <h1 className="sa-welcome-title">Shadow Agent</h1>
      <p className="sa-welcome-sub">
        Expert coding agent. Full-stack apps, APIs, games, scripts, debugging, research — all from chat.
      </p>
      <div className="sa-welcome-grid">
        {SUGGESTIONS.map((s) => (
          <button
            key={s.title}
            type="button"
            className="sa-welcome-card"
            onClick={() => onSelect(s.prompt)}
          >
            <div className="sa-welcome-card-icon">{s.icon}</div>
            <div className="sa-welcome-card-title">{s.title}</div>
            <div className="sa-welcome-card-desc">{s.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
