"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  IconAgent,
  IconBrain,
  IconChat,
  IconCode,
  IconGrid,
  IconHome,
  IconLayers,
  IconPlus,
  IconSearch,
} from "@/components/icons/Icons";
import { ShadowLogo } from "@/components/ShadowLogo";
import type { AgentMode } from "@/lib/modes";
import {
  fetchSessionList,
  getUserProfile,
  userInitials,
  type SessionSummary,
} from "@/lib/sessions";

interface SidebarProps {
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onSetMode: (mode: AgentMode) => void;
  onOpenIntegrations?: () => void;
  onRefreshHistory?: () => void;
  refreshKey?: number;
  currentSessionId?: string;
  currentTitle?: string;
  currentMode: AgentMode;
  enabledMcpCount?: number;
  enabledSkillsCount?: number;
}

const HISTORY_PREVIEW = 12;

const MODE_ICONS: Record<AgentMode, typeof IconAgent> = {
  agent: IconCode,
  workflow: IconLayers,
  plan: IconBrain,
  ask: IconChat,
};

export function Sidebar({
  onNewChat,
  onSelectSession,
  onSetMode,
  onOpenIntegrations,
  refreshKey = 0,
  currentSessionId,
  currentTitle,
  currentMode,
  enabledMcpCount = 0,
  enabledSkillsCount = 0,
}: SidebarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [profile] = useState(() => getUserProfile());

  const loadHistory = useCallback(async () => {
    const list = await fetchSessionList();
    setSessions(list);
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory, refreshKey]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter((s) => s.title.toLowerCase().includes(q));
  }, [sessions, searchQuery]);

  const visibleHistory = historyExpanded
    ? filtered
    : filtered.slice(0, HISTORY_PREVIEW);

  const ModeIcon = MODE_ICONS[currentMode];

  const handleNavMode = (mode: AgentMode) => {
    onSetMode(mode);
    onNewChat();
  };

  return (
    <aside className="sa-sidebar sa-sidebar-grok">
      <div className="sa-sidebar-top">
        <Link href="/" className="sa-sidebar-brand" title="Shadow Agent home">
          <ShadowLogo size={24} />
        </Link>
      </div>

      <nav className="sa-sidebar-menu" aria-label="Main">
        <button
          type="button"
          className={`sa-sidebar-menu-item ${searchOpen ? "sa-sidebar-menu-item-active" : ""}`}
          onClick={() => {
            setSearchOpen((v) => !v);
            if (searchOpen) setSearchQuery("");
          }}
        >
          <IconSearch size={18} />
          <span>Search</span>
        </button>

        <button
          type="button"
          className="sa-sidebar-menu-item"
          onClick={onNewChat}
        >
          <IconPlus size={18} />
          <span>New chat</span>
        </button>

        <button
          type="button"
          className={`sa-sidebar-menu-item ${currentMode === "agent" ? "sa-sidebar-menu-item-active" : ""}`}
          onClick={() => handleNavMode("agent")}
        >
          <IconCode size={18} />
          <span>Build</span>
          <span className="sa-sidebar-badge sa-sidebar-badge-new">Agent</span>
        </button>

        <button
          type="button"
          className={`sa-sidebar-menu-item ${currentMode === "workflow" ? "sa-sidebar-menu-item-active" : ""}`}
          onClick={() => handleNavMode("workflow")}
        >
          <IconLayers size={18} />
          <span>Workflow</span>
          <span className="sa-sidebar-badge sa-sidebar-badge-new">Auto</span>
        </button>

        <button
          type="button"
          className={`sa-sidebar-menu-item ${currentMode === "plan" ? "sa-sidebar-menu-item-active" : ""}`}
          onClick={() => handleNavMode("plan")}
        >
          <IconBrain size={18} />
          <span>Plan</span>
        </button>

        <button
          type="button"
          className={`sa-sidebar-menu-item ${currentMode === "ask" ? "sa-sidebar-menu-item-active" : ""}`}
          onClick={() => handleNavMode("ask")}
        >
          <IconChat size={18} />
          <span>Ask</span>
        </button>

        <button
          type="button"
          className="sa-sidebar-menu-item"
          onClick={() => onOpenIntegrations?.()}
        >
          <IconGrid size={18} />
          <span>MCP &amp; Skills</span>
          {(enabledMcpCount > 0 || enabledSkillsCount > 0) && (
            <span className="sa-sidebar-badge">
              {enabledMcpCount + enabledSkillsCount}
            </span>
          )}
        </button>

        <Link href="/#models" className="sa-sidebar-menu-item">
          <IconGrid size={18} />
          <span>Tools &amp; models</span>
        </Link>

        <Link href="/" className="sa-sidebar-menu-item">
          <IconHome size={18} />
          <span>Home</span>
        </Link>
      </nav>

      {searchOpen && (
        <div className="sa-sidebar-search-wrap">
          <input
            type="search"
            className="sa-sidebar-search"
            placeholder="Search chats…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
        </div>
      )}

      <div className="sa-sidebar-history">
        {currentTitle && !currentSessionId && (
          <button type="button" className="sa-sidebar-history-item sa-sidebar-history-item-active">
            {currentTitle}
          </button>
        )}

        {visibleHistory.map((session) => (
          <button
            key={session.id}
            type="button"
            className={`sa-sidebar-history-item ${session.id === currentSessionId ? "sa-sidebar-history-item-active" : ""}`}
            onClick={() => onSelectSession(session.id)}
            title={session.title}
          >
            {session.title}
          </button>
        ))}

        {filtered.length === 0 && searchQuery && (
          <p className="sa-sidebar-history-empty">No chats found</p>
        )}

        {filtered.length > HISTORY_PREVIEW && !historyExpanded && (
          <button
            type="button"
            className="sa-sidebar-see-all"
            onClick={() => setHistoryExpanded(true)}
          >
            See all
          </button>
        )}

        {historyExpanded && filtered.length > HISTORY_PREVIEW && (
          <button
            type="button"
            className="sa-sidebar-see-all"
            onClick={() => setHistoryExpanded(false)}
          >
            Show less
          </button>
        )}
      </div>

      <div className="sa-sidebar-profile">
        <div className="sa-sidebar-avatar" aria-hidden>
          {userInitials(profile.name)}
        </div>
        <div className="sa-sidebar-profile-text">
          <span className="sa-sidebar-profile-name">{profile.name}</span>
          <span className="sa-sidebar-profile-email">{profile.email}</span>
        </div>
        <span className="sa-sidebar-profile-mode" title={`${currentMode} mode`}>
          <ModeIcon size={14} />
        </span>
      </div>
    </aside>
  );
}
