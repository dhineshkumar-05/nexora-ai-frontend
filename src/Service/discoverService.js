const API_BASE = "http://localhost:5000/api";
const MEALDB = "https://www.themealdb.com/api/json/v1/1";

const getJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Unable to fetch recipes.");
  return response.json();
};

const toCard = (meal) => ({
  id: meal.idMeal,
  title: meal.strMeal,
  subtitle: [meal.strArea, meal.strCategory].filter(Boolean).join(" · "),
  tags: meal.strTags ? meal.strTags.split(",").filter(Boolean).slice(0, 3) : [],
  image: meal.strMealThumb,
  url: meal.strSource || meal.strYoutube || `https://www.themealdb.com/meal/${meal.idMeal}`,
  source: "TheMealDB",
});

// Searches by dish name and by main ingredient, then removes duplicates
const searchRecipes = async (query) => {
  const [byName, byIngredient] = await Promise.all([
    getJson(`${MEALDB}/search.php?s=${encodeURIComponent(query)}`),
    getJson(`${MEALDB}/filter.php?i=${encodeURIComponent(query.replace(/\s+/g, "_"))}`),
  ]);

  const meals = new Map();
  const list = (data) => (Array.isArray(data.meals) ? data.meals : []);

  // Name matches first, because they carry more details
  [...list(byName), ...list(byIngredient)].forEach((meal) => {
    if (!meals.has(meal.idMeal)) meals.set(meal.idMeal, toCard(meal));
  });

  return [...meals.values()].slice(0, 24);
};

// Books and Music keep using your backend
export const searchDiscover = async (category, query, token) => {
  if (category === "recipes") return searchRecipes(query);

  const response = await fetch(`${API_BASE}/discover/${category}/search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ query }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to fetch results.");
  }

  return result.data || [];
};      