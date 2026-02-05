"use client";

import { useEffect, useState } from "react";
import { PantryItem } from "@prisma/client";

type EssentialLevel = "ESSENTIAL" | "NICE_TO_HAVE" | "LUXURY" | "UNSURE";

type PantryItemWithRelations = PantryItem;

export default function PantryPage() {
  const [items, setItems] = useState<PantryItemWithRelations[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItems = async () => {
      const res = await fetch("/api/pantry-items");
      const data = await res.json();
      setItems(data.items);
      setLoading(false);
    };
    fetchItems();
  }, []);

  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("General");
  const [newEssential, setNewEssential] = useState<EssentialLevel>("UNSURE");

  const handleAdd = async () => {
    if (!newName.trim()) return;
    const res = await fetch("/api/pantry-items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        category: newCategory,
        essentialLevel: newEssential,
      }),
    });
    const data = await res.json();
    setItems(data.items);
    setNewName("");
  };

  const handleEssentialChange = async (id: string, level: EssentialLevel) => {
    const res = await fetch(`/api/pantry-items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ essentialLevel: level }),
    });
    const data = await res.json();
    setItems(data.items);
  };

  if (loading) {
    return <div>Loading pantry</div>;
  }

  const essentials = items.filter((i) => i.essentialLevel === "ESSENTIAL");
  const niceToHave = items.filter((i) => i.essentialLevel === "NICE_TO_HAVE");
  const unsure = items.filter((i) => i.essentialLevel === "UNSURE");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-1">Pantry</h1>
        <p className="text-sm text-slate-300 max-w-xl">
          Start by adding items you keep around, then mark which are truly
          essential. This view focuses on essential vs nice-to-have, not full
          inventory yet.
        </p>
      </div>

      <section className="border border-slate-800 rounded-lg p-4 space-y-3">
        <h2 className="text-sm font-medium">Add pantry item</h2>
        <div className="flex flex-col md:flex-row gap-2 md:items-center">
          <input
            className="flex-1 rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            placeholder="e.g., Olive oil"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <input
            className="w-40 rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            placeholder="Category"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
          <select
            className="w-44 rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            value={newEssential}
            onChange={(e) =>
              setNewEssential(e.target.value as EssentialLevel)
            }
          >
            <option value="ESSENTIAL">Essential</option>
            <option value="NICE_TO_HAVE">Nice to have</option>
            <option value="LUXURY">Luxury</option>
            <option value="UNSURE">Unsure</option>
          </select>
          <button
            onClick={handleAdd}
            className="px-4 py-2 rounded-md bg-primary-500 hover:bg-primary-400 text-sm font-medium"
          >
            Add
          </button>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        <PantrySection
          title="Essentials"
          description="Items you&apos;d hate to run out of."
          items={essentials}
          onEssentialChange={handleEssentialChange}
        />
        <PantrySection
          title="Nice to have"
          description="Good to have around, but not critical."
          items={niceToHave}
          onEssentialChange={handleEssentialChange}
        />
        <PantrySection
          title="Still deciding"
          description="You&apos;re not sure if these belong in your core pantry yet."
          items={unsure}
          onEssentialChange={handleEssentialChange}
        />
      </section>
    </div>
  );
}

function PantrySection({
  title,
  description,
  items,
  onEssentialChange,
}: {
  title: string;
  description: string;
  items: PantryItemWithRelations[];
  onEssentialChange: (id: string, level: EssentialLevel) => void;
}) {
  return (
    <div className="border border-slate-800 rounded-lg p-4 flex flex-col">
      <div className="mb-3">
        <h2 className="text-sm font-medium">{title}</h2>
        <p className="text-xs text-slate-400">{description}</p>
      </div>
      <div className="space-y-1 flex-1">
        {items.length === 0 && (
          <p className="text-xs text-slate-500">No items yet.</p>
        )}
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between text-sm py-1 border-b border-slate-800/60 last:border-0"
          >
            <div>
              <div className="font-medium text-slate-100">{item.name}</div>
              <div className="text-xs text-slate-500">{item.category}</div>
            </div>
            <select
              className="text-xs rounded-md bg-slate-900 border border-slate-700 px-2 py-1"
              value={item.essentialLevel}
              onChange={(e) =>
                onEssentialChange(item.id, e.target.value as EssentialLevel)
              }
            >
              <option value="ESSENTIAL">Essential</option>
              <option value="NICE_TO_HAVE">Nice to have</option>
              <option value="LUXURY">Luxury</option>
              <option value="UNSURE">Unsure</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
