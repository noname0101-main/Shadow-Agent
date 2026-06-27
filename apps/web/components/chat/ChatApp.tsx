"use client";

import { useCallback, useRef, useState } from "react";
import { ChatWindow } from "@/components/ChatWindow";
import { Header } from "@/components/Header";
import { InputBar } from "@/components/InputBar";
import { IntegrationsPanel } from "@/components/IntegrationsPanel";
import { Sidebar } from "@/components/Sidebar";
import { AUTO_MODEL, AUTO_THINKING } from "@/lib/models";
import { DEFAULT_MODE, type AgentMode } from "@/lib/modes";
import { formatContextForMessage } from "@/lib/context";
import { fetchSession } from "@/lib/sessions";
import {
  loadLocalIntegrationsPrefs,
  type IntegrationsPreferences,
} from "@/lib/integrations";
import type { ChatMessage, FileAttachment, StreamEvent, ThinkingLevel } from "@/lib/types";
import type { ContextUsageSnapshot } from "@/lib/context-types";
import type { ContextItem } from "@/lib/context";

function applyStreamEvent(
  prev: ChatMessage[],
  event: StreamEvent,
  assistantId: string,
): ChatMessage[] {
  const patch = (fn: (m: ChatMessage) => ChatMessage): ChatMessage[] =>
    prev.map((m) => (m.id === assistantId ? fn(m) : m));

  switch (event.type) {
    case "text":
      if (!event.delta) return prev;
      return patch((m) => ({ ...m, content: m.content + event.delta! }));
    case "reasoning":
      if (!event.delta) return prev;
      return patch((m) => ({
        ...m,
        reasoning: (m.reasoning ?? "") + event.delta!,
      }));
    case "tool_start":
      if (!event.name) return prev;
      return patch((m) => {
        const toolCalls = [...(m.toolCalls ?? [])];
        toolCalls.push({
          id: event.id,
          name: event.name!,
          status: "running",
          args: event.args,
        });
        return { ...m, toolCalls };
      });
    case "tool_end":
      if (!event.name) return prev;
      return patch((m) => {
        const toolCalls = (m.toolCalls ?? []).map((tc) => {
          if (event.id && tc.id === event.id) {
            return { ...tc, status: "done" as const, result: event.result };
          }
          if (!event.id && tc.name === event.name && tc.status === "running") {
            return { ...tc, status: "done" as const, result: event.result };
          }
          return tc;
        });
        return { ...m, toolCalls };
      });
    case "routing":
      if (!event.model) return prev;
      return patch((m) => ({
        ...m,
        routingInfo: {
          model: event.model!,
          thinkingLevel: event.thinkingLevel ?? "auto",
          rationale: event.rationale ?? "",
        },
      }));
    case "phase_start":
      if (!event.phase) return prev;
      return patch((m) => {
        const phases = [...(m.phases ?? [])];
        const idx = phases.findIndex((p) => p.phase === event.phase);
        const entry = {
          phase: event.phase!,
          label: event.label ?? event.phase!,
          status: "running" as const,
        };
        if (idx >= 0) phases[idx] = entry;
        else phases.push(entry);
        return { ...m, phases, content: m.content };
      });
    case "phase_end":
      if (!event.phase) return prev;
      return patch((m) => ({
        ...m,
        phases: (m.phases ?? []).map((p) =>
          p.phase === event.phase
            ? {
                ...p,
                status: event.status ?? "done",
                summary: event.summary,
              }
            : p,
        ),
      }));
    case "subagent_start":
      if (!event.id) return prev;
      return patch((m) => ({
        ...m,
        subagents: [
          ...(m.subagents ?? []),
          {
            id: event.id!,
            label: event.label ?? "Subagent",
            task: event.task ?? "",
            status: "running" as const,
          },
        ],
      }));
    case "subagent_end":
      if (!event.id) return prev;
      return patch((m) => ({
        ...m,
        subagents: (m.subagents ?? []).map((s) =>
          s.id === event.id
            ? {
                ...s,
                status: event.status ?? "done",
                summary: event.summary,
              }
            : s,
        ),
      }));
    case "status":
      if (!event.message) return prev;
      return patch((m) => ({
        ...m,
        statusMessages: [
          ...(m.statusMessages ?? []),
          { message: event.message!, level: event.level },
        ],
      }));
    case "step":
      if (event.step == null || event.maxSteps == null) return prev;
      return patch((m) => ({
        ...m,
        currentStep: {
          step: event.step!,
          maxSteps: event.maxSteps!,
          label: event.label,
        },
      }));
    case "fallback":
      if (!event.toModel) return prev;
      return patch((m) => ({
        ...m,
        statusMessages: [
          ...(m.statusMessages ?? []),
          {
            message: `Fallback: ${event.fromModel} → ${event.toModel}`,
            level: "warning" as const,
          },
        ],
      }));
    case "done":
      if (!event.text) return prev;
      return patch((m) => ({ ...m, content: event.text! }));
    case "error":
      return patch((m) => ({
        ...m,
        content: `Error: ${event.message}`,
      }));
    default:
      return prev;
  }
}

export function ChatApp() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [model, setModel] = useState(AUTO_MODEL);
  const [thinkingLevel, setThinkingLevel] = useState(AUTO_THINKING);
  const [maxContextMode, setMaxContextMode] = useState(false);
  const [mode, setMode] = useState<AgentMode>(DEFAULT_MODE);
  const [contextSnapshot, setContextSnapshot] = useState<ContextUsageSnapshot | null>(null);
  const [chatTitle, setChatTitle] = useState<string | undefined>();
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);
  const [integrationsOpen, setIntegrationsOpen] = useState(false);
  const [integrationsPrefs, setIntegrationsPrefs] = useState<IntegrationsPreferences>(
    () => loadLocalIntegrationsPrefs() ?? { enabledMcpServers: [], enabledSkills: [] },
  );
  const abortRef = useRef<AbortController | null>(null);

  const handleNewChat = () => {
    abortRef.current?.abort();
    setMessages([]);
    setSessionId(undefined);
    setChatTitle(undefined);
    setContextSnapshot(null);
    setIsLoading(false);
  };

  const handleSelectSession = useCallback(async (id: string) => {
    abortRef.current?.abort();
    setIsLoading(true);
    try {
      const session = await fetchSession(id);
      if (!session) return;
      setSessionId(session.id);
      setMessages(
        session.messages.map((m) => ({
          id: crypto.randomUUID(),
          role: m.role,
          content: m.content,
        })),
      );
      const firstUser = session.messages.find((m) => m.role === "user");
      setChatTitle(
        firstUser?.content.trim().slice(0, 40) +
          ((firstUser?.content.length ?? 0) > 40 ? "…" : "") || "Chat",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sendMessage = useCallback(
    async (
      content: string,
      attachments: FileAttachment[] = [],
      context: ContextItem[] = [],
    ) => {
      if (isLoading) return;
      if (!content.trim() && attachments.length === 0 && context.length === 0) {
        return;
      }

      const fullMessage = content.trim() + formatContextForMessage(context);

      if (!chatTitle && content.trim()) {
        setChatTitle(
          content.trim().slice(0, 40) + (content.length > 40 ? "…" : ""),
        );
      }

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: content.trim() || "(context attached)",
        attachments: attachments.length > 0 ? attachments : undefined,
      };

      const assistantId = crypto.randomUUID();
      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        toolCalls: [],
        phases: mode === "workflow" ? [] : undefined,
        subagents: [],
        statusMessages: [],
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsLoading(true);

      abortRef.current?.abort();
      abortRef.current = new AbortController();

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: fullMessage,
            sessionId,
            routingMode: model === AUTO_MODEL ? "auto" : "manual",
            model: model === AUTO_MODEL ? undefined : model,
            thinkingLevel:
              thinkingLevel === AUTO_THINKING
                ? undefined
                : (thinkingLevel as ThinkingLevel),
            maxContextMode: maxContextMode || undefined,
            mode,
            attachments,
            enabledMcpServers: integrationsPrefs.enabledMcpServers,
            enabledSkills: integrationsPrefs.enabledSkills,
          }),
          signal: abortRef.current.signal,
        });

        if (!response.ok) {
          const errBody = await response.text();
          throw new Error(errBody || `HTTP ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No response stream");

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const json = line.slice(6);
            if (json === "[DONE]") continue;

            try {
              const event = JSON.parse(json) as StreamEvent;
              if (event.type === "session" && event.sessionId) {
                setSessionId(event.sessionId);
              } else if (
                event.type === "context_usage" &&
                event.segments &&
                event.totalTokens != null &&
                event.maxTokens != null &&
                event.percentFull != null
              ) {
                setContextSnapshot({
                  segments: event.segments,
                  totalTokens: event.totalTokens,
                  baselineTokens: event.baselineTokens ?? 0,
                  maxTokens: event.maxTokens,
                  percentFull: event.percentFull,
                  model: event.model ?? model,
                  modelName: event.modelName ?? event.model ?? model,
                  routingMode: event.routingMode ?? (model === AUTO_MODEL ? "auto" : "manual"),
                  maxContextMode: event.maxContextMode ?? maxContextMode,
                });
              } else {
                setMessages((prev) =>
                  applyStreamEvent(prev, event, assistantId),
                );
              }
            } catch {
              // Skip malformed events
            }
          }
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        const message = err instanceof Error ? err.message : "Unknown error";
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: `Error: ${message}` }
              : m,
          ),
        );
      } finally {
        setIsLoading(false);
        setHistoryRefreshKey((k) => k + 1);
      }
    },
    [isLoading, sessionId, model, thinkingLevel, maxContextMode, mode, chatTitle, integrationsPrefs],
  );

  return (
    <div className="sa-app">
      <Sidebar
        onNewChat={handleNewChat}
        onSelectSession={handleSelectSession}
        onSetMode={setMode}
        onOpenIntegrations={() => setIntegrationsOpen(true)}
        refreshKey={historyRefreshKey}
        currentSessionId={sessionId}
        currentTitle={chatTitle}
        currentMode={mode}
        enabledMcpCount={integrationsPrefs.enabledMcpServers.length}
        enabledSkillsCount={integrationsPrefs.enabledSkills.length}
      />

      <div className="sa-main">
        <Header
          title={chatTitle ?? "New chat"}
          sessionId={sessionId}
          model={model}
          mode={mode}
          maxContextMode={maxContextMode}
          contextSnapshot={contextSnapshot}
        />

        <div className="sa-chat-area">
          <ChatWindow
            messages={messages}
            isLoading={isLoading}
            onSuggestion={(prompt) => sendMessage(prompt, [], [])}
          />
        </div>

        <div className="sa-input-area">
          <div className="sa-input-wrap">
            <InputBar
              onSend={sendMessage}
              model={model}
              onModelChange={setModel}
              thinkingLevel={thinkingLevel}
              onThinkingLevelChange={setThinkingLevel}
              maxContextMode={maxContextMode}
              onMaxContextModeChange={setMaxContextMode}
              mode={mode}
              onModeChange={setMode}
              disabled={isLoading}
            />
            <p className="sa-disclaimer">
              Shadow Agent — autonomous. No limits.
            </p>
          </div>
        </div>
      </div>

      <IntegrationsPanel
        open={integrationsOpen}
        onClose={() => setIntegrationsOpen(false)}
        onPreferencesChange={setIntegrationsPrefs}
      />
    </div>
  );
}
