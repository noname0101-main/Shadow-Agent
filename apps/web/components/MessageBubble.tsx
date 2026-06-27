"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { ChatMessage } from "@/lib/types";
import { ShadowLogo } from "@/components/ShadowLogo";
import { IconPaperclip } from "@/components/icons/Icons";
import { ToolCallPanel } from "./ToolCallPanel";
import { PhaseStepper } from "./PhaseStepper";
import { SubagentPanel } from "./SubagentPanel";

const ReactMarkdown = dynamic(
  () => import("react-markdown").then((mod) => mod.default),
  { ssr: false },
);

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div className={`sa-msg-row ${isUser ? "sa-msg-row-user" : ""}`}>
      <div className={`sa-msg-avatar ${isUser ? "sa-msg-avatar-user" : "sa-msg-avatar-assistant"}`}>
        {isUser ? "U" : <ShadowLogo size={22} />}
      </div>

      <div className="sa-msg-content">
        <div className="sa-msg-name">{isUser ? "You" : "Shadow Agent"}</div>

        {!isUser && message.routingInfo && (
          <div className="sa-routing-badge" title={message.routingInfo.rationale}>
            {message.routingInfo.model.split("/").pop()} · {message.routingInfo.thinkingLevel} thinking
          </div>
        )}

        {!isUser && message.phases && message.phases.length > 0 && (
          <PhaseStepper
            phases={message.phases}
            currentStep={message.currentStep}
          />
        )}

        {!isUser && message.statusMessages && message.statusMessages.length > 0 && (
          <div className="sa-status-feed">
            {message.statusMessages.slice(-4).map((s, i) => (
              <div
                key={`${s.message}-${i}`}
                className={`sa-status-line sa-status-${s.level ?? "info"}`}
              >
                {s.message}
              </div>
            ))}
          </div>
        )}

        {!isUser && message.subagents && message.subagents.length > 0 && (
          <SubagentPanel subagents={message.subagents} />
        )}

        {!isUser && message.toolCalls && message.toolCalls.length > 0 && (
          <ToolCallPanel toolCalls={message.toolCalls} />
        )}

        {!isUser && message.reasoning && (
          <ReasoningBlock content={message.reasoning} />
        )}

        <div className={`sa-msg-body ${isUser ? "sa-msg-body-user" : "sa-markdown"}`}>
          {isUser ? (
            <>
              <p>{message.content}</p>
              {message.attachments && message.attachments.length > 0 && (
                <div className="sa-msg-attachments">
                  {message.attachments.map((a) => (
                    <span key={a.path} className="sa-msg-attachment">
                      <IconPaperclip size={14} /> {a.name}
                    </span>
                  ))}
                </div>
              )}
            </>
          ) : message.content ? (
            <MarkdownContent content={message.content} />
          ) : (
            <span className="sa-msg-placeholder">Thinking...</span>
          )}
        </div>
      </div>
    </div>
  );
}

function ReasoningBlock({ content }: { content: string }) {
  const [open, setOpen] = useState(false);
  if (!content.trim()) return null;

  return (
    <div className="sa-reasoning-block">
      <button
        type="button"
        className="sa-reasoning-toggle"
        onClick={() => setOpen(!open)}
      >
        {open ? "▾" : "▸"} Reasoning
      </button>
      {open && <pre className="sa-reasoning-body">{content}</pre>}
    </div>
  );
}

function MarkdownContent({ content }: { content: string }) {
  const [remarkGfm, setRemarkGfm] = useState<
    typeof import("remark-gfm").default | null
  >(null);

  useEffect(() => {
    void import("remark-gfm").then((mod) => setRemarkGfm(() => mod.default));
  }, []);

  if (!remarkGfm) {
    return <pre style={{ whiteSpace: "pre-wrap", margin: 0 }}>{content}</pre>;
  }

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]}>
      {content}
    </ReactMarkdown>
  );
}
