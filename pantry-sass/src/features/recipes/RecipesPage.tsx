"use client";

import { useEffect, useState } from "react";
import { Recipe } from "@prisma/client";

type RecipeFrequency = "GO_TO" | "REGULAR" | "OCCASIONAL" | "RARE";

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecipes = async () => {
      const res = await fetch("/api/recipes");
      const data = await res.json();
      setRecipes(data.recipes);
      setLoading(false);
    };
    fetchRecipes();
  }, []);

  const [newName, setNewName] = useState("");
  const [newFrequency, setNewFrequency] =
    useState<RecipeFrequency>("REGULAR");

  const handleAdd = async () => {
    if (!newName.trim()) return;
    const res = await fetch("/api/recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName, frequency: newFrequency }),
    });
    const data = await res.json();
    setRecipes(data.recipes);
    setNewName("");
  };

  const handleFrequencyChange = async (
    id: string,
    frequency: RecipeFrequency,
  ) => {
    const res = await fetch(`/api/recipes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ frequency }),
    });
    const data = await res.json();
    setRecipes(data.recipes);
  };

  if (loading) {
    return <div>Loading recipes</div>;
  }

  const goTo = recipes.filter((r) => r.frequency === "GO_TO");
  const regular = recipes.filter((r) => r.frequency === "REGULAR");
  const occasional = recipes.filter((r) => r.frequency === "OCCASIONAL");
  const rare = recipes.filter((r) => r.frequency === "RARE");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-1">Recipes</h1>
        <p className="text-sm text-slate-300 max-w-xl">
          Capture the recipes you actually cook and label which ones are
          weeknight go-tos vs occasional projects.
        </p>
      </div>

      <section className="border border-slate-800 rounded-lg p-4 space-y-3">
        <h2 className="text-sm font-medium">Add recipe</h2>
        <div className="flex flex-col md:flex-row gap-2 md:items-center">
          <input
            className="flex-1 rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            placeholder="e.g., Tuesday night pasta"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <select
            className="w-44 rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            value={newFrequency}
            onChange={(e) =>
              setNewFrequency(e.target.value as RecipeFrequency)
            }
          >
            <option value="GO_TO">Go-to</option>
            <option value="REGULAR">Regular</option>
            <option value="OCCASIONAL">Occasional</option>
            <option value="RARE">Once in a blue moon</option>
          </select>
          <button
            onClick={handleAdd}
            className="px-4 py-2 rounded-md bg-primary-500 hover:bg-primary-400 text-sm font-medium"
          >
            Add
          </button>
        </div>
      </section>

      <section className="grid md:grid-cols-4 gap-4">
        <RecipeColumn
          title="Go-to"
          description="Your staple recipes you come back to again and again."
          recipes={goTo}
          onFrequencyChange={handleFrequencyChange}
        />
        <RecipeColumn
          title="Regular"
          description="Recipes in the current rotation."
          recipes={regular}
          onFrequencyChange={handleFrequencyChange}
        />
        <RecipeColumn
          title="Occasional"
          description="Nice to have in your back pocket."
          recipes={occasional}
          onFrequencyChange={handleFrequencyChange}
        />
        <RecipeColumn
          title="Once in a blue moon"
          description="Fun projects or very specific situations."
          recipes={rare}
          onFrequencyChange={handleFrequencyChange}
        />
      </section>
    </div>
  );
}

function RecipeColumn({
  title,
  description,
  recipes,
  onFrequencyChange,
}: {
  title: string;
  description: string;
  recipes: Recipe[];
  onFrequencyChange: (id: string, frequency: RecipeFrequency) => void;
}) {
  return (
    <div className="border border-slate-800 rounded-lg p-4 flex flex-col">
      <div className="mb-3">
        <h2 className="text-sm font-medium">{title}</h2>
        <p className="text-xs text-slate-400">{description}</p>
      </div>
      <div className="space-y-1 flex-1">
        {recipes.length === 0 && (
          <p className="text-xs text-slate-500">No recipes yet.</p>
        )}
        {recipes.map((recipe) => (
          <div
            key={recipe.id}
            className="flex items-center justify-between text-sm py-1 border-b border-slate-800/60 last:border-0"
          >
            <div className="font-medium text-slate-100">{recipe.name}</div>
            <select
              className="text-xs rounded-md bg-slate-900 border border-slate-700 px-2 py-1"
              value={recipe.frequency}
              onChange={(e) =>
                onFrequencyChange(recipe.id, e.target.value as RecipeFrequency)
              }
            >
              <option value="GO_TO">Go-to</option>
              <option value="REGULAR">Regular</option>
              <option value="OCCASIONAL">Occasional</option>
              <option value="RARE">Once in a blue moon</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
