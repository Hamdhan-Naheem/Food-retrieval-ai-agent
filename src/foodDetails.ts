export async function getFoodDetails(id: number) {
  console.log("Fetching food details for ID:", id);

  const response = await fetch(`https://dummyjson.com/recipes/${id}`);

  const data = await response.json();

  console.log("Food details:", data);

  return data;
}
