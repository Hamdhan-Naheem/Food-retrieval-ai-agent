import { modelWithTool } from "./model.ts";
import { runTool } from "./runTool.ts";
import type { BaseMessageLike } from "@langchain/core/messages";

const question =
  process.argv.slice(2).join(" ") ||
  "Give me Indian cuisine with a rating above 4.5";

const message = [
  {
    role: "system",
    content: `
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
  },

  {
    role: "user",
    content: question,
  },
];

async function runAgent() {
  const messages: BaseMessageLike[] = [...message];

  for (let countLoop = 0; countLoop <= 4; countLoop++) {
    console.log(`\nLLM CALL ${countLoop + 1}...`);

    const response = await modelWithTool.invoke(messages);

    const calls = response.tool_calls;

    console.log(
      "calls: ",
      calls?.map((n) => n.name),
    );

    console.log("calls length: ",calls?.length)

    if (!calls?.length) {
      console.log("No calls required...");
      return response.text;
    } else {
      console.log("\nTools Required");

      messages.push(response);

      for (const call of calls) {
        const toolResult = await runTool(call);
        console.log("loop call: ", call.name);
        console.log("loop args: ", call.args);
        messages.push(toolResult);
      }
    }
  }
}

const finalResult = await runAgent();

console.log("Final result:", finalResult);
