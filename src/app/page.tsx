"use client";

import { useState, useCallback } from "react";
import type { Message } from "@/lib/types";
import Header from "@/components/header";
import ChatContainer from "@/components/chat-container";
import InputBar from "@/components/input-bar";

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const handleSend = useCallback(async (content: string) => {
    const userMessage: Message = { role: "user", content };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);
    setStreamingContent("");

    const abortController = new AbortController();
    const safetyTimeout = setTimeout(() => abortController.abort(), 70000);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
        signal: abortController.signal,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let finalResponse = "";
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = JSON.parse(line.slice(6));
          if (data.error) {
            throw new Error(data.error);
          }
          if (data.done) {
            continue;
          }
          if (data.token) {
            if (data.reset) {
              finalResponse = data.token;
            } else {
              finalResponse += data.token;
            }
            setStreamingContent(finalResponse);
          }
        }
      }

      if (finalResponse) {
        setMessages((prev) => [...prev, { role: "assistant", content: finalResponse }]);
      }
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Something went wrong";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Error: ${errMsg}` },
      ]);
    } finally {
      clearTimeout(safetyTimeout);
      setIsLoading(false);
      setStreamingContent("");
    }
  }, [messages]);

  return (
    <div className="h-full flex flex-col">
      <Header />
      <div className="flex items-center justify-center gap-2 px-4 py-1.5 border-b border-border/30">
        <button
          onClick={() => setShowSearch(!showSearch)}
          className="flex items-center gap-1.5 text-xs text-foreground/40 hover:text-foreground/70 transition-colors"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          {showSearch ? "Hide" : "Web"} Search
        </button>
      </div>
      {showSearch && (
        <div className="border-b border-border/30 px-4 py-3 bg-surface/20">
          <div className="max-w-3xl mx-auto">
            <div className="gcse-search"></div>
          </div>
        </div>
      )}
      <ChatContainer
        messages={messages}
        isLoading={isLoading}
        streamingContent={streamingContent}
      />
      <InputBar onSend={handleSend} disabled={isLoading} />
    </div>
  );
}
