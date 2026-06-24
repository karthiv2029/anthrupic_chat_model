"use client";

import { useEffect, useRef } from "react";
import type { Message } from "@/lib/types";
import MessageBubble from "./message-bubble";

interface ChatContainerProps {
  messages: Message[];
  isLoading: boolean;
  streamingContent: string;
}

export default function ChatContainer({ messages, isLoading, streamingContent }: ChatContainerProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-12 h-12 mx-auto mb-5 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-foreground/90 mb-2">How can I help you today?</h1>
          <p className="text-sm text-foreground/50">
            I can search the web, answer questions, and self-correct my responses.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6">
      <div className="max-w-3xl mx-auto space-y-5">
        {messages.map((msg, i) => (
          <MessageBubble key={i} role={msg.role} content={msg.content} />
        ))}
        {isLoading && streamingContent && (
          <MessageBubble role="assistant" content={streamingContent} isStreaming />
        )}
        {isLoading && !streamingContent && (
          <div className="flex gap-3 animate-fade-in">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 shrink-0 flex items-center justify-center">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <div className="flex items-center gap-1.5 py-2">
              <span className="w-1.5 h-1.5 rounded-full bg-foreground/40" style={{ animation: "pulse-dot 1.4s infinite ease-in-out both", animationDelay: "0s" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-foreground/40" style={{ animation: "pulse-dot 1.4s infinite ease-in-out both", animationDelay: "0.16s" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-foreground/40" style={{ animation: "pulse-dot 1.4s infinite ease-in-out both", animationDelay: "0.32s" }} />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
