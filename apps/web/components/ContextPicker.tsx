"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ContextItem, ContextItemType } from "@/lib/context";
import {
  IconAt,
  IconChevronRight,
  IconCodebase,
  IconFile,
  IconFolder,
  IconGlobe,
  IconUpload,
} from "@/components/icons/Icons";

interface WorkspaceEntry {
  name: string;
  path: string;
  type: "file" | "dir";
}

interface WorkspaceResponse {
  path: string;
  parent: string | null;
  items: WorkspaceEntry[];
}

interface ContextPickerProps {
  onAdd: (item: ContextItem) => void;
  onAttachFiles: () => void;
  disabled?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingItems: ContextItem[];
}

const CONTEXT_ACTIONS: Array<{
  type: ContextItemType | "upload";
  label: string;
  desc: string;
  Icon: typeof IconFile;
}> = [
  { type: "file", label: "Files", desc: "Pick files from workspace", Icon: IconFile },
  { type: "folder", label: "Folders", desc: "Add a project folder", Icon: IconFolder },
  { type: "codebase", label: "Codebase", desc: "Full workspace context", Icon: IconCodebase },
  { type: "web", label: "Web", desc: "Fetch URL documentation", Icon: IconGlobe },
  { type: "upload", label: "Upload", desc: "Attach local files", Icon: IconUpload },
];

export function ContextPicker({
  onAdd,
  onAttachFiles,
  disabled,
  open,
  onOpenChange,
  existingItems,
}: ContextPickerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"menu" | "browse" | "web">("menu");
  const [browseType, setBrowseType] = useState<"file" | "folder">("file");
  const [browsePath, setBrowsePath] = useState(".");
  const [entries, setEntries] = useState<WorkspaceEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [webUrl, setWebUrl] = useState("");

  const loadDirectory = useCallback(async (dirPath: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/workspace?path=${encodeURIComponent(dirPath)}`,
      );
      if (!res.ok) throw new Error("Failed to load");
      const data = (await res.json()) as WorkspaceResponse;
      setBrowsePath(dirPath);
      setEntries(data.items ?? []);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) {
      setMode("menu");
      setWebUrl("");
      return;
    }
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onOpenChange(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, onOpenChange]);

  const openBrowse = (type: "file" | "folder") => {
    setBrowseType(type);
    setMode("browse");
    void loadDirectory(".");
  };

  const selectEntry = (entry: WorkspaceEntry) => {
    if (entry.type === "dir") {
      if (browseType === "folder") {
        onAdd({
          id: crypto.randomUUID(),
          type: "folder",
          label: entry.name,
          path: entry.path,
        });
        onOpenChange(false);
        return;
      }
      void loadDirectory(entry.path);
      return;
    }

    onAdd({
      id: crypto.randomUUID(),
      type: "file",
      label: entry.name,
      path: entry.path,
    });
    onOpenChange(false);
  };

  const handleAction = (type: ContextItemType | "upload") => {
    if (type === "upload") {
      onAttachFiles();
      onOpenChange(false);
      return;
    }
    if (type === "codebase") {
      if (!existingItems.some((i) => i.type === "codebase")) {
        onAdd({
          id: crypto.randomUUID(),
          type: "codebase",
          label: "Codebase",
        });
      }
      onOpenChange(false);
      return;
    }
    if (type === "web") {
      setMode("web");
      return;
    }
    openBrowse(type === "folder" ? "folder" : "file");
  };

  const addWebContext = () => {
    const raw = webUrl.trim();
    if (!raw) return;
    const normalized = raw.startsWith("http") ? raw : `https://${raw}`;
    let label = raw;
    try {
      label = new URL(normalized).hostname;
    } catch {
      return;
    }
    onAdd({
      id: crypto.randomUUID(),
      type: "web",
      label,
      url: normalized,
    });
    onOpenChange(false);
  };

  const browseLabel =
    browsePath === "." ? "workspace" : browsePath.replace(/\\/g, "/");

  return (
    <div className="sa-context-wrap" ref={ref}>
      <button
        type="button"
        className={`sa-context-trigger ${open ? "sa-context-trigger-active" : ""}`}
        onClick={() => !disabled && onOpenChange(!open)}
        disabled={disabled}
        title="Add context"
        aria-label="Add context"
      >
        <IconAt size={15} />
      </button>

      {open && (
        <div className="sa-context-menu">
          {mode === "menu" && (
            <>
              <div className="sa-context-menu-header">Add context</div>
              {CONTEXT_ACTIONS.map((action) => (
                <button
                  key={action.type}
                  type="button"
                  className="sa-context-menu-item"
                  onClick={() => handleAction(action.type)}
                >
                  <span className="sa-context-menu-icon">
                    <action.Icon size={16} />
                  </span>
                  <span className="sa-context-menu-text">
                    <strong>{action.label}</strong>
                    <span>{action.desc}</span>
                  </span>
                </button>
              ))}
            </>
          )}

          {mode === "browse" && (
            <>
              <div className="sa-context-menu-header">
                <button
                  type="button"
                  className="sa-context-back"
                  onClick={() => {
                    if (browsePath === ".") {
                      setMode("menu");
                      return;
                    }
                    const parent = browsePath.includes("/")
                      ? browsePath.split("/").slice(0, -1).join("/") || "."
                      : ".";
                    void loadDirectory(parent);
                  }}
                >
                  ←
                </button>
                {browseType === "file" ? "Files" : "Folders"} · {browseLabel}
              </div>
              <div className="sa-context-browse">
                {loading && <div className="sa-context-browse-empty">Loading…</div>}
                {!loading && entries.length === 0 && (
                  <div className="sa-context-browse-empty">Empty folder</div>
                )}
                {!loading &&
                  entries.map((entry) => (
                    <button
                      key={entry.path}
                      type="button"
                      className="sa-context-browse-item"
                      onClick={() => selectEntry(entry)}
                    >
                      {entry.type === "dir" ? (
                        <IconFolder size={15} />
                      ) : (
                        <IconFile size={15} />
                      )}
                      <span>{entry.name}</span>
                      {entry.type === "dir" && browseType === "file" && (
                        <span className="sa-context-browse-arrow">
                          <IconChevronRight size={14} />
                        </span>
                      )}
                    </button>
                  ))}
              </div>
            </>
          )}

          {mode === "web" && (
            <>
              <div className="sa-context-menu-header">
                <button
                  type="button"
                  className="sa-context-back"
                  onClick={() => setMode("menu")}
                >
                  ←
                </button>
                Web URL
              </div>
              <div className="sa-context-web">
                <input
                  type="url"
                  value={webUrl}
                  onChange={(e) => setWebUrl(e.target.value)}
                  placeholder="https://docs.example.com"
                  className="sa-context-web-input"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addWebContext();
                    }
                  }}
                />
                <button
                  type="button"
                  className="sa-context-web-add"
                  onClick={addWebContext}
                  disabled={!webUrl.trim()}
                >
                  Add
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
