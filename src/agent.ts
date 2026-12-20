import OpenAi from "openai";
import dotenv from "dotenv";
import { getFood } from "./food.ts";
import { getFoodDetails } from "./foodDetails.ts";

dotenv.config();

const client = new OpenAi({
  apiKey: process.env.OPENAI_API_KEY,
});

const config = {
  model: "gpt-4.1-mini",
  instructions: `
    You are a helpful AI assistant for Hamdhan's Restaurant.

    Your responsibility is to answer customer questions about
    the restaurant's menu, ingredients, ratings, calories,
    cuisine, and cooking information.

    Follow these rules:

    1. Use getFood when you need to retrieve the restaurant menu.

    2. Use getFoodDetails when you need detailed information
       about a specific food item.

    3. If you do not know the food ID, retrieve the menu first
       using getFood.

    4. Use the correct food ID from the menu to call
       getFoodDetails.

    5. Never guess or invent food IDs or food information.

    6. If the available information is insufficient, use
       the appropriate tool to retrieve more information.

    7. Do not call unnecessary tools or repeat tool calls
       when the required information is already available.

    8. If the question is a greeting, respond directly
       without calling any tools.

    9. If the requested information is unavailable,
       inform the customer politely.

    10. Provide clear, concise, and friendly answers based
        on the retrieved data.
  `,
};

const question =
  process.argv.slice(2).join(" ") ||
  "What are the ingredients of Classic Margherita Pizza?";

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

const foodDetailTool: OpenAi.Responses.Tool = {
  type: "function",
  name: "getFoodDetails",
  description: "Get detailed information about a food item using its ID.",
  parameters: {
    type: "object",
    properties: {
      itemId: {
        type: "integer",
        description: "The food ID retrieved from the menu",
      },
    },
    required: ["itemId"],
    additionalProperties: false,
  },
  strict: true,
};

async function runTool(call: OpenAi.Responses.ResponseFunctionToolCall) {
  if (call.name === "getFood") {
    return await getFood();
  } else if (call.name === "getFoodDetails") {
    const { itemId } = JSON.parse(call.arguments);
    console.log("Received food ID:", itemId);
    return await getFoodDetails(itemId);
  } else {
    throw new Error(`Unknown name: ${call.name}`);
  }
}

async function runAgent() {
  const input: OpenAi.Responses.ResponseInput = [
    { role: "user", content: question },
  ];

  for (let countLoop = 0; countLoop <= 4; countLoop++) {
    console.log(`\nLLM CALL ${countLoop + 1} ...`);
    const response = await client.responses.create({
      ...config,
      input,
      tools: [Menutool, foodDetailTool],
      tool_choice: countLoop === 4 ? "none" : "auto",
      parallel_tool_calls: false,
    });

    const call = response.output.find((o) => o.type === "function_call");

    if (!call) {
      console.log("No tool call required...");
      return response.output_text;
    }

    console.log(`Tool Call Required: ${call.name}`);

    const toolOutput = await runTool(call);
    console.log("Tool name:", call.name);
    input.push(call);
    input.push({
      type: "function_call_output",
      call_id: call.call_id,
      output: JSON.stringify(toolOutput),
    });
  }
}

const result = await runAgent();
console.log("Final response: ", result);
