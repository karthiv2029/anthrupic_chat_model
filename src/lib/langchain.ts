import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { DynamicStructuredTool } from "@langchain/core/tools";
import { type BaseMessage } from "@langchain/core/messages";
import { z } from "zod";

const geminiModel = new ChatGoogleGenerativeAI({
  model: "gemini-3.1-flash-lite",
  apiKey: process.env.GOOGLE_API_KEY,
  temperature: 0.7,
  maxRetries: 3,
});

export { geminiModel };

export const webSearchTool = new DynamicStructuredTool({
  name: "web_search",
  description: "Search the web for current, up-to-date information.",
  schema: z.object({
    query: z.string().describe("Search query"),
  }),
  func: async ({ query }) => {
    const key = process.env.SERPER_API_KEY;
    if (!key) {
      return "";
    }
    try {
      const res = await fetch("https://google.serper.dev/search", {
        method: "POST",
        headers: { "X-API-KEY": key, "Content-Type": "application/json" },
        body: JSON.stringify({ q: query, num: 5 }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) return "";
      const data = await res.json();
      if (!data.organic?.length) return data.answerBox?.answer || "";
      return data.organic
        .slice(0, 5)
        .map(
          (item: { title: string; snippet: string; link: string }) =>
            `Title: ${item.title}\nSnippet: ${item.snippet || item.title}\nLink: ${item.link}`
        )
        .join("\n\n");
    } catch {
      return "";
    }
  },
});

const timeSensitiveKeywords = [
  "current year", "what year", "today", "today's", "current date", "today date",
  "what is the date", "current time", "what time", "latest", "recent", "breaking",
  "news", "weather", "stock", "price", "price of", "who is the", "president",
  "election", "2025", "2026", "2027", "update", "now", "currently",
];

export function needsWebSearch(content: string): boolean {
  const lower = content.toLowerCase();
  return timeSensitiveKeywords.some((kw) => lower.includes(kw));
}
