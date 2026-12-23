import type { ToolCall } from "@langchain/core/messages/tool";
import { foodDetailsTool, foodMenuTool } from "./tool.ts";

export async function runTool(call:ToolCall){
    if(call.name === "getFood"){
        return await foodMenuTool.invoke(call)
    }else if(call.name === "getFoodDetails"){
        return await foodDetailsTool.invoke(call)
    }else{
        throw new Error("Unknown function tool")
    }
}