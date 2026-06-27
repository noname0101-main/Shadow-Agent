"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  fetchIntegrations,
  saveIntegrations,
  installMcpCatalog,
  sourceLabel,
  mcpStatusLabel,
  installStatusLabel,
  MCP_CATEGORY_LABELS,
  type IntegrationsSnapshot,
  type IntegrationsPreferences,
  type McpServerEntry,
} from "@/lib/integrations";

interface IntegrationsPanelProps {
  open: boolean;
  onClose: () => void;
  onPreferencesChange?: (prefs: IntegrationsPreferences) => void;
}

type Tab = "mcp" | "skills";

export function IntegrationsPanel({
  open,
  onClose,
  onPreferencesChange,
}: IntegrationsPanelProps) {
  const [tab, setTab] = useState<Tab>("mcp");
  const [snapshot, setSnapshot] = useState<IntegrationsSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mcpSearch, setMcpSearch] = useState("");
  const [mcpCategory, setMcpCategory] = useState<string>("all");
  const [prefs, setPrefs] = useState<IntegrationsPreferences>({
    enabledMcpServers: [],
    enabledSkills: [],
  });
  const [installing, setInstalling] = useState(false);
  const [installProgress, setInstallProgress] = useState<string | null>(null);
  const autoInstallStarted = useRef(false);

  const pendingInstallCount = useMemo(() => {
    if (!snapshot) return 0;
    return snapshot.mcpServers.filter(
      (s) =>
        s.source === "catalog" &&
        s.installStatus !== "installed" &&
        s.packageName,
    ).length;
  }, [snapshot]);

  const handleInstallAll = useCallback(
    async (force = false) => {
      setInstalling(true);
      setInstallProgress("Downloader MCP-pakker…");
      setError(null);
      try {
        const result = await installMcpCatalog({ force });
        setSnapshot(result.snapshot);
        setInstallProgress(
          `Færdig: ${result.installed} installeret, ${result.skipped} allerede cachet, ${result.failed} fejlede`,
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Install failed");
        setInstallProgress(null);
      } finally {
        setInstalling(false);
      }
    },
    [],
  );

  const handleInstallOne = useCallback(async (serverId: string) => {
    setInstalling(true);
    setError(null);
    try {
      const result = await installMcpCatalog({ serverIds: [serverId] });
      setSnapshot(result.snapshot);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Install failed");
    } finally {
      setInstalling(false);
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchIntegrations();
      setSnapshot(data);
      setPrefs(data.preferences);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) {
      autoInstallStarted.current = false;
      setInstallProgress(null);
      return;
    }
    void load();
  }, [open, load]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const mcpCategories = useMemo(() => {
    if (!snapshot) return [];
    const cats = new Set(
      snapshot.mcpServers.map((s) => s.category).filter(Boolean) as string[],
    );
    return ["all", ...Array.from(cats).sort()];
  }, [snapshot]);

  const filteredMcpServers = useMemo(() => {
    if (!snapshot) return [];
    const q = mcpSearch.trim().toLowerCase();
    return snapshot.mcpServers.filter((server) => {
      if (mcpCategory !== "all" && server.category !== mcpCategory) return false;
      if (!q) return true;
      return (
        server.name.toLowerCase().includes(q) ||
        server.description?.toLowerCase().includes(q) ||
        server.packageName?.toLowerCase().includes(q) ||
        server.id.toLowerCase().includes(q)
      );
    });
  }, [snapshot, mcpSearch, mcpCategory]);

  const groupedMcpServers = useMemo(() => {
    const groups = new Map<string, McpServerEntry[]>();
    for (const server of filteredMcpServers) {
      const key = server.category ?? "custom";
      const list = groups.get(key) ?? [];
      list.push(server);
      groups.set(key, list);
    }
    return groups;
  }, [filteredMcpServers]);

  const toggleMcp = (id: string) => {
    setPrefs((prev) => ({
      ...prev,
      enabledMcpServers: prev.enabledMcpServers.includes(id)
        ? prev.enabledMcpServers.filter((s) => s !== id)
        : [...prev.enabledMcpServers, id],
    }));
  };

  const toggleSkill = (id: string) => {
    setPrefs((prev) => ({
      ...prev,
      enabledSkills: prev.enabledSkills.includes(id)
        ? prev.enabledSkills.filter((s) => s !== id)
        : [...prev.enabledSkills, id],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const updated = await saveIntegrations(prefs);
      setSnapshot(updated);
      setPrefs(updated.preferences);
      onPreferencesChange?.(updated.preferences);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="sa-integrations-overlay" onClick={onClose} role="presentation">
      <div
        className="sa-integrations-panel sa-integrations-panel-wide"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Integrations"
      >
        <div className="sa-integrations-header">
          <div>
            <h2>Integrations</h2>
            <p className="sa-integrations-subtitle">
              {snapshot
                ? `${snapshot.catalogCount} built-in MCP servers · no install needed (npx)`
                : "MCP servers, skills, and extensions"}
            </p>
          </div>
          <button
            type="button"
            className="sa-integrations-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="sa-integrations-tabs">
          <button
            type="button"
            className={tab === "mcp" ? "sa-integrations-tab-active" : ""}
            onClick={() => setTab("mcp")}
          >
            MCP Servers
            {snapshot ? ` (${snapshot.mcpServers.length})` : ""}
          </button>
          <button
            type="button"
            className={tab === "skills" ? "sa-integrations-tab-active" : ""}
            onClick={() => setTab("skills")}
          >
            Skills
            {snapshot ? ` (${snapshot.skills.length})` : ""}
          </button>
        </div>

        <div className="sa-integrations-body">
          {loading && <p className="sa-integrations-status">Loading…</p>}
          {error && <p className="sa-integrations-error">{error}</p>}

          {!loading && snapshot && tab === "mcp" && (
            <>
              <div className="sa-integrations-toolbar">
                <input
                  type="search"
                  className="sa-integrations-search"
                  placeholder="Search MCP servers…"
                  value={mcpSearch}
                  onChange={(e) => setMcpSearch(e.target.value)}
                />
                <div className="sa-integrations-toolbar-row">
                  <div className="sa-integrations-chips">
                    {mcpCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={
                          mcpCategory === cat ? "sa-integrations-chip-active" : ""
                        }
                        onClick={() => setMcpCategory(cat)}
                      >
                        {cat === "all" ? "All" : (MCP_CATEGORY_LABELS[cat] ?? cat)}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="sa-integrations-install-btn"
                    onClick={() => void handleInstallAll(false)}
                    disabled={installing || pendingInstallCount === 0}
                  >
                    {installing
                      ? "Installerer…"
                      : pendingInstallCount > 0
                        ? `Install alle (${pendingInstallCount})`
                        : "Alle installeret"}
                  </button>
                </div>
                {installProgress && (
                  <p className="sa-integrations-install-progress">{installProgress}</p>
                )}
              </div>

              {snapshot.mcpConfigPath && (
                <p className="sa-integrations-meta">
                  Custom config: {snapshot.mcpConfigPath}
                </p>
              )}

              {filteredMcpServers.length === 0 ? (
                <div className="sa-integrations-empty">
                  <p>No MCP servers match your search.</p>
                </div>
              ) : (
                [...groupedMcpServers.entries()].map(([category, servers]) => (
                  <section key={category} className="sa-integrations-group">
                    <h3 className="sa-integrations-group-title">
                      {MCP_CATEGORY_LABELS[category] ?? "Custom"}
                    </h3>
                    <ul className="sa-integrations-list">
                      {servers.map((server) => (
                        <li key={server.id} className="sa-integrations-item">
                          <label className="sa-integrations-toggle">
                            <input
                              type="checkbox"
                              checked={prefs.enabledMcpServers.includes(server.id)}
                              onChange={() => toggleMcp(server.id)}
                              disabled={server.disabled}
                            />
                            <span className="sa-integrations-item-main">
                              <span className="sa-integrations-item-title-row">
                                <span className="sa-integrations-item-title">
                                  {server.name}
                                </span>
                                {server.official && (
                                  <span className="sa-integrations-tag">
                                    Official
                                  </span>
                                )}
                                {server.source === "catalog" && (
                                  <span className="sa-integrations-tag sa-integrations-tag-npx">
                                    npx
                                  </span>
                                )}
                              </span>
                              {server.description && (
                                <span className="sa-integrations-item-desc">
                                  {server.description}
                                </span>
                              )}
                              {server.packageName && (
                                <span className="sa-integrations-item-meta">
                                  {server.packageName}
                                </span>
                              )}
                              <span
                                className={`sa-integrations-badge sa-integrations-badge-${server.status}`}
                              >
                                {server.status === "connected"
                                  ? `${server.toolCount} tools`
                                  : mcpStatusLabel(server.status)}
                              </span>
                              {prefs.enabledMcpServers.includes(server.id) && (
                                <span className="sa-integrations-badge sa-integrations-badge-connected">
                                  Enabled
                                </span>
                              )}
                              {server.source === "catalog" && server.installStatus && (
                                <span
                                  className={`sa-integrations-badge sa-integrations-badge-install sa-integrations-badge-install-${server.installStatus}`}
                                >
                                  {installStatusLabel(server.installStatus)}
                                </span>
                              )}
                              {server.envHint && server.missingEnv?.length ? (
                                <span className="sa-integrations-item-error">
                                  {server.envHint}
                                </span>
                              ) : null}
                              {server.error && !server.missingEnv?.length && (
                                <span className="sa-integrations-item-error">
                                  {server.error}
                                </span>
                              )}
                              {server.source === "catalog" &&
                                server.installStatus === "not_installed" &&
                                server.packageName && (
                                  <button
                                    type="button"
                                    className="sa-integrations-install-one"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      void handleInstallOne(server.id);
                                    }}
                                    disabled={installing}
                                  >
                                    Install
                                  </button>
                                )}
                            </span>
                          </label>
                          {server.tools.length > 0 && (
                            <ul className="sa-integrations-tools">
                              {server.tools.map((tool) => (
                                <li key={tool.qualifiedName}>{tool.name}</li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))
              )}
            </>
          )}

          {!loading && snapshot && tab === "skills" && (
            <>
              <p className="sa-integrations-meta">
                Scanned: {snapshot.skillSearchPaths.join(", ")}
              </p>
              {snapshot.skills.length === 0 ? (
                <div className="sa-integrations-empty">
                  <p>No skills found.</p>
                  <p>
                    Add <code>SKILL.md</code> files to{" "}
                    <code>~/.shadow-agent/skills/</code> or{" "}
                    <code>workspace/.shadow/skills/</code>
                  </p>
                </div>
              ) : (
                <ul className="sa-integrations-list">
                  {snapshot.skills.map((skill) => (
                    <li key={skill.id} className="sa-integrations-item">
                      <label className="sa-integrations-toggle">
                        <input
                          type="checkbox"
                          checked={prefs.enabledSkills.includes(skill.id)}
                          onChange={() => toggleSkill(skill.id)}
                        />
                        <span className="sa-integrations-item-main">
                          <span className="sa-integrations-item-title">
                            {skill.name}
                          </span>
                          <span className="sa-integrations-item-meta">
                            {skill.description}
                          </span>
                          <span className="sa-integrations-badge">
                            {sourceLabel(skill.source)}
                          </span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        <div className="sa-integrations-footer">
          <span className="sa-integrations-footer-hint">
            Pakker installeres via npx uden at aktivere servere
          </span>
          <button
            type="button"
            className="sa-integrations-save"
            onClick={() => void handleSave()}
            disabled={saving || loading}
          >
            {saving ? "Saving…" : "Save preferences"}
          </button>
        </div>
      </div>
    </div>
  );
}
