import { tool } from "langchain";
import zod from "zod";
import { getFood } from "../src/food.ts";
import { getFoodDetails } from "../src/foodDetails.ts";

export const foodMenuTool = tool(() => getFood(), {
  name: "getFood",
  description: `
    Retrieve all food names and IDs from the restaurant menu.
    One call returns the entire menu.
    Reuse previously retrieved menu data.
  `,
  schema: zod.object({}),
});

export const foodDetailsTool = tool(({ itemId }) => getFoodDetails(itemId), {
  name: "getFoodDetails",
  description: `
      Retrieve ingredients, calories, ratings and other details
      of a specific food item using its ID.
      Do not repeat calls for previously retrieved food IDs.
    `,
  schema: zod.object({
    itemId: zod.number(),
  }),
});
