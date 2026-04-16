import { ChatOpenAI } from "@langchain/openai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { pull } from "langchain-hub";
import { z } from "zod";

// 1. Define the tool
const get_weather = {
  name: "get_weather",
  description: "Get the weather in a given city",
  parameters: z.object({
    city: z.string().describe("The city name"),
  }),
  fn: async ({ city }: { city: string }) => {
    // Mock weather data
    const weatherData = {
      New York: "Sunny",
      London: "Cloudy",
      Tokyo: "Rainy",
    };
    return {
      weather: weatherData[city] || "Unknown",
    };
  },
};

// 2. Initialize the model
const model = new ChatOpenAI({
  model: "gpt-4o-mini",
  temperature: 0,
});

// 3. Create the agent
const agent = await createReactAgent({
  model,
  tools: [get_weather],
  systemMessage: "You are a helpful weather assistant.",
});

// 4. Run the agent
const result = await agent.invoke({
  messages: [{ role: "user", content: "What is the weather like in New York?" }],
});

console.log(result);