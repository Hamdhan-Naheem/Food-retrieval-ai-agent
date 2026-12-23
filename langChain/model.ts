import { ChatOpenAI } from "@langchain/openai";
import dotenv from "dotenv";
import { foodDetailsTool, foodMenuTool } from "./tool.ts";

dotenv.config();

export const model = new ChatOpenAI({
  model: "gpt-4.1-mini",
  useResponsesApi: true,
});

export const modelWithTool = model.bindTools([foodDetailsTool, foodMenuTool], {
  parallel_tool_calls: false,
});
