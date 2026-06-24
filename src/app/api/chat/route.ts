import { type BaseMessage, HumanMessage, AIMessage } from "@langchain/core/messages";
import { graph } from "@/lib/langgraph";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function serializeMessages(msg: { role: string; content: string }[]): BaseMessage[] {
  return msg.map((m) => {
    if (m.role === "user") return new HumanMessage(m.content);
    if (m.role === "assistant") return new AIMessage(m.content);
    return new HumanMessage(m.content);
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { messages } = body as { messages: { role: string; content: string }[] };

    if (!messages?.length) {
      return Response.json({ error: "Messages are required" }, { status: 400 });
    }

    const langchainMessages = serializeMessages(messages);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const eventStream = await graph.stream(
            { messages: langchainMessages },
            { streamMode: "values" }
          );

          let lastAiIndex = -1;

          for await (const event of eventStream) {
            const msgs = event.messages;
            if (!msgs?.length) continue;

            for (let i = msgs.length - 1; i >= 0; i--) {
              const msg = msgs[i];
              if (msg instanceof AIMessage && typeof msg.content === "string" && msg.content) {
                if (i !== lastAiIndex) {
                  lastAiIndex = i;
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ token: msg.content, reset: true })}\n\n`)
                  );
                }
                break;
              }
            }
          }

          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`)
          );
        } catch (error) {
          const errMsg = error instanceof Error ? error.message : "Internal error";
          const isRateLimit = errMsg.includes("429") || errMsg.includes("quota");
          const userMsg = isRateLimit
            ? `⚠️ Rate limit hit. The free tier is limited (~20 req/min). Wait a moment and try again.`
            : `Error: ${errMsg}`;
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ token: userMsg, done: true })}\n\n`)
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : "Invalid request";
    return Response.json({ error: errMsg }, { status: 400 });
  }
}
