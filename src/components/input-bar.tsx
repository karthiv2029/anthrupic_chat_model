"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";

interface InputBarProps {
  onSend: (message: string) => void;
  disabled: boolean;
}

export default function InputBar({ onSend, disabled }: InputBarProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
    }
  };

  const handleSubmit = (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="border-t border-border/40 bg-background/80 backdrop-blur-sm shrink-0">
      <form
        onSubmit={handleSubmit}
        className="max-w-3xl mx-auto px-4 py-3 flex gap-2 items-end"
      >
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              adjustHeight();
            }}
            onKeyDown={handleKeyDown}
            placeholder="Message Anthrupic AI..."
            rows={1}
            disabled={disabled}
            className="w-full resize-none rounded-xl border border-border/60 bg-surface/50 px-4 py-3 pr-12 text-sm text-foreground placeholder-foreground/30 outline-none focus:border-border focus:bg-surface transition-colors disabled:opacity-50"
          />
        </div>
        <button
          type="submit"
          disabled={disabled || !input.trim()}
          className="shrink-0 w-9 h-9 rounded-lg bg-foreground/10 hover:bg-foreground/20 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 2L11 13" />
            <path d="M22 2l-7 20-4-9-9-4 20-7z" />
          </svg>
        </button>
      </form>
      <p className="text-[11px] text-center text-foreground/25 pb-2">
        Anthrupic AI can search the web and self-correct responses.
      </p>
    </div>
  );
}
