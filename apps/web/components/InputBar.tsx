"use client";

import {
  useCallback,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { ContextPicker } from "@/components/ContextPicker";
import { ModeSelector } from "@/components/ModeSelector";
import { ModelSelector } from "@/components/ModelSelector";
import {
  IconCodebase,
  IconFile,
  IconFolder,
  IconGlobe,
  IconPaperclip,
  IconUpload,
  IconX,
} from "@/components/icons/Icons";
import { getModeOption, type AgentMode } from "@/lib/modes";
import type { ContextItem } from "@/lib/context";
import type { FileAttachment, PendingAttachment } from "@/lib/types";

interface InputBarProps {
  onSend: (
    message: string,
    attachments: FileAttachment[],
    context: ContextItem[],
  ) => void;
  model: string;
  onModelChange: (modelId: string) => void;
  thinkingLevel: string;
  onThinkingLevelChange: (level: string) => void;
  maxContextMode: boolean;
  onMaxContextModeChange: (enabled: boolean) => void;
  mode: AgentMode;
  onModeChange: (mode: AgentMode) => void;
  disabled?: boolean;
}

export function InputBar({
  onSend,
  model,
  onModelChange,
  thinkingLevel,
  onThinkingLevelChange,
  maxContextMode,
  onMaxContextModeChange,
  mode,
  onModeChange,
  disabled,
}: InputBarProps) {
  const modeOption = getModeOption(mode);
  const [value, setValue] = useState("");
  const [pending, setPending] = useState<PendingAttachment[]>([]);
  const [contextItems, setContextItems] = useState<ContextItem[]>([]);
  const [contextOpen, setContextOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, []);

  const uploadFiles = useCallback(async (files: FileList) => {
    const newPending: PendingAttachment[] = Array.from(files).map((file) => ({
      id: crypto.randomUUID(),
      file,
      uploading: true,
    }));

    setPending((prev) => [...prev, ...newPending]);

    for (const item of newPending) {
      try {
        const formData = new FormData();
        formData.append("files", item.file);

        const res = await fetch("/api/upload", { method: "POST", body: formData });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error ?? "Upload failed");
        }

        const data = (await res.json()) as { files?: FileAttachment[] };
        const uploaded = data.files?.[0];
        if (!uploaded) throw new Error("Upload failed");

        setPending((prev) =>
          prev.map((p) =>
            p.id === item.id
              ? { ...p, uploading: false, uploaded: uploaded }
              : p,
          ),
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : "Upload failed";
        setPending((prev) =>
          prev.map((p) =>
            p.id === item.id
              ? { ...p, uploading: false, error: message }
              : p,
          ),
        );
      }
    }
  }, []);

  const removeAttachment = (id: string) => {
    setPending((prev) => prev.filter((p) => p.id !== id));
  };

  const addContext = (item: ContextItem) => {
    setContextItems((prev) => {
      const exists = prev.some(
        (p) =>
          p.type === item.type &&
          p.path === item.path &&
          p.url === item.url,
      );
      if (exists) return prev;
      return [...prev, item];
    });
  };

  const submit = () => {
    const uploaded = pending
      .filter((p) => p.uploaded)
      .map((p) => p.uploaded!);

    const stillUploading = pending.some((p) => p.uploading);
    if (
      (!value.trim() && uploaded.length === 0 && contextItems.length === 0) ||
      disabled ||
      stillUploading
    ) {
      return;
    }

    onSend(value.trim(), uploaded, contextItems);
    setValue("");
    setPending([]);
    setContextItems([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
      return;
    }
    if (e.key === "@") {
      setContextOpen(true);
    }
  };

  const hasUploading = pending.some((p) => p.uploading);
  const canSend =
    !disabled &&
    !hasUploading &&
    (value.trim().length > 0 ||
      pending.some((p) => p.uploaded) ||
      contextItems.length > 0);

  return (
    <form className="sa-input-form" onSubmit={handleSubmit}>
      {(pending.length > 0 || contextItems.length > 0) && (
        <div className="sa-input-attachments">
          {contextItems.map((item) => (
            <span key={item.id} className={`sa-context-chip sa-context-chip-${item.type}`}>
              {item.type === "file" && <IconFile size={13} />}
              {item.type === "folder" && <IconFolder size={13} />}
              {item.type === "codebase" && <IconCodebase size={13} />}
              {item.type === "web" && <IconGlobe size={13} />}
              {item.label}
              <button
                type="button"
                className="sa-input-chip-remove"
                onClick={() =>
                  setContextItems((prev) => prev.filter((c) => c.id !== item.id))
                }
                aria-label={`Remove ${item.label}`}
              >
                <IconX size={12} />
              </button>
            </span>
          ))}
          {pending.map((p) => (
            <span
              key={p.id}
              className={`sa-input-chip ${p.uploading ? "sa-input-chip-uploading" : ""}`}
            >
              <IconPaperclip size={13} /> {p.file.name}
              {p.uploading && " …"}
              {p.error && ` (${p.error})`}
              {!p.uploading && (
                <button
                  type="button"
                  className="sa-input-chip-remove"
                  onClick={() => removeAttachment(p.id)}
                  aria-label="Remove attachment"
                >
                  <IconX size={12} />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      <div className="sa-input-row">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            adjustHeight();
          }}
          onKeyDown={handleKeyDown}
          placeholder={modeOption.placeholder}
          disabled={disabled}
          rows={1}
          className="sa-input-textarea"
        />

        <button
          type="submit"
          className="sa-input-send"
          disabled={!canSend}
          title="Send message"
          aria-label="Send message"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      </div>

      <div className="sa-input-toolbar">
        <div className="sa-input-toolbar-left">
          <ContextPicker
            onAdd={addContext}
            existingItems={contextItems}
            onAttachFiles={() => fileInputRef.current?.click()}
            disabled={disabled}
            open={contextOpen}
            onOpenChange={setContextOpen}
          />

          <input
            ref={fileInputRef}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files?.length) {
                void uploadFiles(e.target.files);
                e.target.value = "";
              }
            }}
          />

          <button
            type="button"
            className="sa-input-icon-btn sa-input-icon-btn-sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || mode === "ask"}
            title={mode === "ask" ? "Upload not available in Ask mode" : "Upload files"}
            aria-label="Upload files"
          >
            <IconUpload size={16} />
          </button>

          <ModeSelector value={mode} onChange={onModeChange} disabled={disabled} />
        </div>

        <ModelSelector
          value={model}
          onChange={onModelChange}
          thinkingLevel={thinkingLevel}
          onThinkingLevelChange={onThinkingLevelChange}
          maxContextMode={maxContextMode}
          onMaxContextModeChange={onMaxContextModeChange}
          disabled={disabled}
          compact
          dropUp
        />
      </div>
    </form>
  );
}
