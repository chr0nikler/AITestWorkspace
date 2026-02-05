"use client";

import { useEffect, useState } from "react";
import { PantryItem, Recipe } from "@prisma/client";

type RecipeFrequency = "GO_TO" | "REGULAR" | "OCCASIONAL" | "RARE";

interface RecipeWithIngredients extends Recipe {
  // Simplified for now: just track count of linked essentials
  essentialCount?: number;
  availableEssentialCount?: number;
}

export default function PlannerPage() {
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [recipes, setRecipes] = useState<RecipeWithIngredients[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [pantryRes, recipesRes] = await Promise.all([
        fetch("/api/pantry-items"),
        fetch("/api/recipes"),
      ]);
      const pantryJson = await pantryRes.json();
      const recipesJson = await recipesRes.json();

      const items: PantryItem[] = pantryJson.items;
      const recs: RecipeWithIngredients[] = recipesJson.recipes;

      // For this prototype, we approximate availability by checking whether
      // the recipe is marked as GO_TO and counting how many essentials you have.
      const essentials = items.filter((i) => i.essentialLevel === "ESSENTIAL");

      const enriched = recs.map((r) => {
        const score = essentials.length; // stub until we add real linking
        return {
          ...r,
          essentialCount: essentials.length,
          availableEssentialCount: score,
        };
      });

      setPantryItems(items);
      setRecipes(enriched);
      setLoading(false);
    };

    fetchData();
  }, []);

  if (loading) {
    return <div>Loading planner</div>;
  }

  const goToRecipes = recipes.filter((r) => r.frequency === "GO_TO");
  const otherRecipes = recipes.filter((r) => r.frequency !== "GO_TO");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-1">What can I cook?</h1>
        <p className="text-sm text-slate-300 max-w-xl">
          This view will eventually look at specific ingredients per recipe. For
          now, it gives you a simple way to see your go-to recipes next to your
          essentials.
        </p>
      </div>

      <section className="grid md:grid-cols-2 gap-4">
        <div className="border border-slate-800 rounded-lg p-4">
          <h2 className="text-sm font-medium mb-2">Your essentials</h2>
          <p className="text-xs text-slate-400 mb-2">
            These are the items you&apos;ve marked as essential in your pantry.
          </p>
          <ul className="space-y-1 text-sm">
            {pantryItems
              .filter((i) => i.essentialLevel === "ESSENTIAL")
              .map((item) => (
                <li
                  key={item.id}
                  className="flex justify-between border-b border-slate-800/60 last:border-0 py-1"
                >
                  <span>{item.name}</span>
                  <span className="text-xs text-slate-500">
                    {item.category}
                  </span>
                </li>
              ))}
            {pantryItems.filter((i) => i.essentialLevel === "ESSENTIAL").length ===
              0 && (
              <p className="text-xs text-slate-500">
                No essentials yet. Mark some items as essential in the Pantry
                tab.
              </p>
            )}
          </ul>
        </div>

        <div className="border border-slate-800 rounded-lg p-4">
          <h2 className="text-sm font-medium mb-2">Go-to recipes</h2>
          <p className="text-xs text-slate-400 mb-2">
            As you connect recipes to ingredients, this will highlight which
            ones are fully covered by your pantry.
          </p>
          <ul className="space-y-1 text-sm">
            {goToRecipes.map((recipe) => (
              <li
                key={recipe.id}
                className="flex justify-between border-b border-slate-800/60 last:border-0 py-1"
              >
                <span>{recipe.name}</span>
                <span className="text-xs text-slate-500">Go-to</span>
              </li>
            ))}
            {goToRecipes.length === 0 && (
              <p className="text-xs text-slate-500">
                No go-to recipes yet. In the Recipes tab, mark your staples as
                &quot;Go-to&quot;.
              </p>
            )}
          </ul>

          {otherRecipes.length > 0 && (
            <div className="mt-4">
              <h3 className="text-xs font-medium text-slate-400 mb-1">
                Other recipes
              </h3>
              <ul className="space-y-1 text-xs">
                {otherRecipes.map((recipe) => (
                  <li
                    key={recipe.id}
                    className="flex justify-between text-slate-400 border-b border-slate-800/60 last:border-0 py-1"
                  >
                    <span>{recipe.name}</span>
                    <span>
                      {formatFrequency(recipe.frequency as RecipeFrequency)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function formatFrequency(freq: RecipeFrequency): string {
  switch (freq) {
    case "GO_TO":
      return "Go-to";
    case "REGULAR":
      return "Regular";
    case "OCCASIONAL":
      return "Occasional";
    case "RARE":
      return "Once in a blue moon";
    default:
      return freq;
  }
}
