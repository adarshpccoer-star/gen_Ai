// import { task, entrypoint, Annotation, StateGraph, START, END } from "@langchain/langgraph";
// import { ChatAnthropic } from "@langchain/anthropic";
// import dotenv from "dotenv";
// import { ChatOpenAI } from "@langchain/openai";
// import { HumanMessage } from "@langchain/core/messages";
// dotenv.config();


// const llm = new ChatOpenAI({
//   model: "google/gemma-4-31b-it:free",
//   apiKey: process.env.OPENROUTER_API_KEY,
//   configuration: {
//     baseURL: "https://openrouter.ai/api/v1",
//   },
// });

// const GraphState = Annotation.Root({
//   messages: Annotation<any[]>({
//     reducer: (x, y) => x.concat(y),
//     default: () => [],
//   }),
// });
// /**
//  * Single Task: Combined generation, wordplay, and twist logic 
//  * into one system instruction.
//  */
// // Node
// const llmNode = async (state: typeof GraphState.State) => {
//   const topic = state.messages[state.messages.length - 1].content;
//   const prompt = `
//     Write a high-quality joke about ${topic}.
//     Requirements:
//     1. It must have a clear punchline.
//     2. Use clever wordplay.
//     3. Include a surprising twist at the end.
//   `;
//   const response = await llm.invoke(prompt);


//   return {
//     messages: [response],
//   };
// };

// // Build Graph
// const graph = new StateGraph(GraphState)
//   .addNode("model", llmNode)
//   .addEdge(START, "model")
//   .addEdge("model", END)
//   .compile();

// const result = await graph.invoke({
//   messages: [new HumanMessage({content: "coding"})],
// });

// console.log(result.messages);
