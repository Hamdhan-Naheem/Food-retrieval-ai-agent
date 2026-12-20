import OpenAi from "openai";
import dotenv from "dotenv";
import { getFood } from "./food.ts";

dotenv.config();

const client = new OpenAi({
  apiKey: process.env.OPENAI_API_KEY,
});

const config = {
  model: "gpt-6.2-sol",
  instructions:
    "Youre a helpful assistant that hepls anwer question about food from hamdhan's restaurant",
};

const question =
  process.argv.slice(2).join(" ") ||
  "Give me Indian cuisine with a rating above 4.5";

const Menutool: OpenAi.Responses.Tool = {
  type: "function",
  name: "getFood",
  description: "Get current menu from Hamdhan's restaurant.",
  parameters: {
    type: "object",
    properties: {},
    required: [],
    additionalProperties: false,
  },
  strict: true,
};

const input: OpenAi.Responses.ResponseInput = [
  { role: "user", content: question },
];

const first = await client.responses.create({
  ...config,
  input,
  tools: [Menutool],
  parallel_tool_calls: false,
});

console.log("First LLM call successfully...");

const call = first.output.find((o) => o.type === "function_call");

if (!call) {
  console.log("No tool call required...");
  console.log(first.output_text);
} else {
  const foodList = await getFood();

  input.push(...first.output);
  input.push({
    type: "function_call_output",
    call_id: call.call_id,
    output: JSON.stringify(foodList),
  });

  console.log("Second LLM call with tool output...");

  const final = await client.responses.create({
    ...config,
    input,
  });

  console.log("Final output: ", final.output_text);
}
