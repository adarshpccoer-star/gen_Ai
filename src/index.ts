// import { HumanMessage, AIMessage } from "@langchain/core/messages";
// import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

// const GraphState = Annotation.Root({
//   messages: Annotation<any[]>({
//     reducer: (x, y) => x.concat(y),
//     default: () => [],
//   }),
// });

// const llmNode = async (state: typeof GraphState.State) => {
//   return {
//     messages: [new AIMessage("response1 added manually")],
//   };
// };

// const llmNode2 = async (state: typeof GraphState.State) => {
//   return {
//     messages: [new AIMessage("response added manually")],
//   };
// };

// const graph = new StateGraph(GraphState)
//   .addNode("model", llmNode)
//   .addNode("model2", llmNode2)
//   .addEdge(START, "model")
//   .addEdge("model", "model2")
//   .addEdge("model2", END)
//   .compile();

// const result = await graph.invoke({
//   messages: [new HumanMessage("Hello!")],
// });

// console.log(result.messages.map((message) => message.content));