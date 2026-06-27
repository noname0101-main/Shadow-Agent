"use client";

import { useEffect, useRef } from "react";
import type { ChatMessage } from "@/lib/types";
import { MessageBubble } from "./MessageBubble";
import { WelcomeScreen } from "./WelcomeScreen";

interface ChatWindowProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSuggestion: (prompt: string) => void;
}

export function ChatWindow({ messages, isLoading, onSuggestion }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  if (messages.length === 0) {
    return <WelcomeScreen onSelect={onSuggestion} />;
  }

  return (
    <div className="sa-chat-window">
      <div className="sa-messages">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
      </div>

      {isLoading && (
        <div className="sa-typing">
          <div className="sa-typing-dots">
            <span className="sa-dot" />
            <span className="sa-dot" />
            <span className="sa-dot" />
          </div>
          Shadow Agent is working...
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
