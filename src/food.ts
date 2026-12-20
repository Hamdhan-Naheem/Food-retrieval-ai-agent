export async function getFood() {
  console.log("food items are fetching....");
  const response = await fetch("https://dummyjson.com/recipes");

  if (!response.ok) {
    throw new Error("Failed to fetch users");
  }

  const data = await response.json();

  return data.recipes.map((food: { id: number; name: string }) => ({
    id: food.id,
    name: food.name,
  }));
}
