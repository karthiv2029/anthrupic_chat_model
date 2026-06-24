"use client";

import { useState } from "react";

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
}

export default function MessageBubble({ role, content, isStreaming }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (role === "user") {
    return (
      <div className="flex justify-end animate-fade-in">
        <div className="max-w-[80%] md:max-w-[70%] bg-user-bubble rounded-2xl rounded-br-sm px-4 py-2.5">
          <p className="text-sm leading-6 text-foreground whitespace-pre-wrap">{content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 animate-fade-in group">
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 shrink-0 flex items-center justify-center mt-0.5">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <div className="prose prose-sm prose-invert max-w-none">
          {isStreaming ? (
            <>
              <StreamingText content={content} />
              <span className="inline-block w-1.5 h-4 bg-foreground/60 ml-0.5 animate-pulse rounded-sm align-text-bottom" />
            </>
          ) : (
            <FormattedText content={content} />
          )}
        </div>
        {!isStreaming && content && (
          <button
            onClick={handleCopy}
            className="mt-1 opacity-0 group-hover:opacity-100 transition-opacity text-xs text-foreground/40 hover:text-foreground/80"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        )}
      </div>
    </div>
  );
}

function StreamingText({ content }: { content: string }) {
  if (!content) return null;
  return <FormattedText content={content} />;
}

function FormattedText({ content }: { content: string }) {
  const lines = content.split("\n");
  const formatted: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeContent = "";
  let codeLanguage = "";

  lines.forEach((line, i) => {
    const codeMatch = line.match(/^```(\w*)/);
    if (codeMatch) {
      if (inCodeBlock) {
        formatted.push(
          <pre key={i} className="bg-black/40 rounded-lg p-3 my-2 overflow-x-auto text-xs leading-5">
            <code>{codeContent.trim()}</code>
          </pre>
        );
        codeContent = "";
        codeLanguage = "";
      }
      inCodeBlock = !inCodeBlock;
      return;
    }

    if (inCodeBlock) {
      codeContent += line + "\n";
      return;
    }

    if (line.startsWith("## ")) {
      formatted.push(
        <h2 key={i} className="text-base font-semibold mt-4 mb-1 text-foreground/90">
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      formatted.push(
        <h3 key={i} className="text-sm font-semibold mt-3 mb-1 text-foreground/90">
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith("- ")) {
      formatted.push(
        <li key={i} className="text-sm leading-6 text-foreground/85 ml-4 list-disc">
          {line.slice(2)}
        </li>
      );
    } else if (line.match(/^\d+\. /)) {
      formatted.push(
        <li key={i} className="text-sm leading-6 text-foreground/85 ml-4 list-decimal">
          {line.replace(/^\d+\. /, "")}
        </li>
      );
    } else if (line.trim() === "") {
      formatted.push(<div key={i} className="h-2" />);
    } else {
      const boldParts = line.split(/(\*\*[^*]+\*\*)/g);
      const inline = boldParts.map((part, j) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={j} className="font-semibold">{part.slice(2, -2)}</strong>;
        }
        return part;
      });
      formatted.push(
        <p key={i} className="text-sm leading-6 text-foreground/85">
          {inline}
        </p>
      );
    }
  });

  return formatted;
}
