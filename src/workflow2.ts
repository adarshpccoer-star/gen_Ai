// import { task, entrypoint } from "@langchain/langgraph";
// import dotenv from "dotenv";
// import { ChatOpenAI } from "@langchain/openai";

// dotenv.config();

// const llm = new ChatOpenAI({
//   model: "google/gemma-4-31b-it:free",
//   apiKey: process.env.OPENROUTER_API_KEY,
//   configuration: {
//     baseURL: "https://openrouter.ai/api/v1",
//   },
// });


// // 1. Generate Initial Joke
// const generateJoke = task("generateJoke", async (topic: string) => {
//   const msg = await llm.invoke(`
// You are a professional stand-up comedian.

// Write a short joke about "${topic}".

// Requirements:
// - Keep it under 3 sentences
// - Must be original and witty
// - Include a clear setup and punchline
// - Make it understandable to a general audience
// - Avoid dark/offensive humor

// Return ONLY the joke text.
//   `);

//   return msg.content as string;
// });


// // 2. Punchline Validator
// function checkPunchline(joke: string) {
//   if (joke.includes("?") || joke.includes("!")) {
//     return "Pass";
//   }
//   return "Fail";
// }


// // 3. Improve Joke
// const improveJoke = task("improveJoke", async (joke: string) => {
//   const msg = await llm.invoke(`
// You are a comedy writer improving a joke.

// Rewrite the joke below to make it funnier.

// Improvement Goals:
// - Add stronger wordplay
// - Improve punchline timing
// - Make wording tighter and sharper
// - Keep original joke meaning/theme

// Original Joke:
// "${joke}"

// Return ONLY the improved joke.
//   `);

//   return msg.content as string;
// });


// // 4. Final Polish
// const polishJoke = task("polishJoke", async (joke: string) => {
//   const msg = await llm.invoke(`
// You are a top-tier comedy editor.

// Take the joke below and add a surprising twist ending
// that makes the punchline more unexpected and memorable.

// Requirements:
// - Keep it concise
// - Preserve humor
// - Make ending clever/unexpected
// - Do not over-explain

// Joke:
// "${joke}"

// Return ONLY the final polished joke.
//   `);

//   return msg.content as string;
// });


// // 5. Workflow
// const workflow = entrypoint(
//   "jokeMaker",
//   async (topic: string) => {
//     const originalJoke = await generateJoke(topic);

//     if (checkPunchline(originalJoke) === "Pass") {
//       return originalJoke;
//     }

//     const improvedJoke = await improveJoke(originalJoke);
//     const polishedJoke = await polishJoke(improvedJoke);

//     return polishedJoke;
//   }
// );


// // 6. Stream Execution
// const stream = await workflow.stream("code", {
//   streamMode: "updates",
// });

// for await (const step of stream) {
//   console.log(step);
// }