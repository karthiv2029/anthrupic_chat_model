import {
  StateGraph,
  Annotation,
} from "@langchain/langgraph";
import {
  type BaseMessage,
  AIMessage,
  HumanMessage,
  SystemMessage,
} from "@langchain/core/messages";
import {
  geminiModel,
  webSearchTool,
  needsWebSearch,
} from "./langchain";

const GraphState = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (a, b) => [...a, ...b],
    default: () => [],
  }),
});

const PROMPT = new SystemMessage(
  "You are a helpful AI assistant. Answer concisely using Markdown."
);

async function generate(state: typeof GraphState.State) {
  const result = await geminiModel.invoke([PROMPT, ...state.messages]);
  return { messages: [result] };
}

async function searchWeb(state: typeof GraphState.State) {
  const lastUserMsg = [...state.messages]
    .reverse()
    .find((m) => m instanceof HumanMessage);
  const query = lastUserMsg?.content as string || "";

  const searchText = await webSearchTool.invoke({ query });
  const searchContext = searchText
    ? `Web search results for "${query}":\n${searchText}`
    : "No web search results were found. Answer from your own knowledge.";

  return { messages: [new HumanMessage(`Search context:\n${searchContext}`)] };
}

function route(state: typeof GraphState.State): "search_web" | "generate" {
  const lastUserMsg = [...state.messages]
    .reverse()
    .find((m) => m instanceof HumanMessage);
  return (lastUserMsg && needsWebSearch(lastUserMsg.content as string))
    ? "search_web"
    : "generate";
}

const workflow = new StateGraph(GraphState)
  .addNode("search_web", searchWeb)
  .addNode("generate", generate)
  .addNode("route", (state) => ({}))
  .addEdge("__start__", "route")
  .addConditionalEdges("route", route, {
    search_web: "search_web",
    generate: "generate",
  })
  .addEdge("search_web", "generate")
  .addEdge("generate", "__end__");

export const graph = workflow.compile();
