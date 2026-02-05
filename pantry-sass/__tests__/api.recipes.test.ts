import { GET as getRecipes, POST as postRecipes } from "../app/api/recipes/route";
import { PATCH as patchRecipe } from "../app/api/recipes/[id]/route";

jest.mock("@/lib/db", () => {
  const state = {
    user: null as null | { id: string },
    recipes: [] as Array<{
      id: string;
      userId: string;
      name: string;
      frequency: string;
      createdAt: Date;
    }>,
  };

  const prisma = {
    user: {
      findFirst: jest.fn(async () => state.user),
      create: jest.fn(async () => {
        state.user = { id: "user_1" };
        return state.user;
      }),
    },
    recipe: {
      findMany: jest.fn(async ({ where, orderBy }: any) => {
        const results = state.recipes
          .filter((r) => r.userId === where.userId)
          .slice();

        if (orderBy?.createdAt === "desc") {
          results.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        }

        return results;
      }),
      create: jest.fn(async ({ data }: any) => {
        const id = `recipe_${state.recipes.length + 1}`;
        const recipe = {
          id,
          userId: data.userId,
          name: data.name,
          frequency: data.frequency,
          createdAt: new Date(Date.now() + state.recipes.length),
        };
        state.recipes.push(recipe);
        return recipe;
      }),
      update: jest.fn(async ({ where, data }: any) => {
        const idx = state.recipes.findIndex((r) => r.id === where.id);
        if (idx === -1) {
          throw new Error("Record not found");
        }
        state.recipes[idx] = { ...state.recipes[idx], ...data };
        return state.recipes[idx];
      }),
      findUnique: jest.fn(async ({ where }: any) => {
        return state.recipes.find((r) => r.id === where.id) ?? null;
      }),
    },
  };

  return { prisma };
});

const makeReq = (body: any) =>
  ({
    json: async () => body,
  }) as any;

describe("/api/recipes", () => {
  it("GET returns recipes array", async () => {
    const res = await getRecipes();
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json).toEqual({ recipes: [] });
  });

  it("POST validates name", async () => {
    const res = await postRecipes(makeReq({}));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json).toEqual({ error: "Name is required" });
  });

  it("POST creates a recipe and returns recipes ordered by createdAt desc", async () => {
    await postRecipes(makeReq({ name: "Older", frequency: "REGULAR" }));
    const res = await postRecipes(makeReq({ name: "Newer", frequency: "OCCASIONAL" }));

    const json = await res.json();
    expect(json.recipes.map((r: any) => r.name)).toEqual(["Newer", "Older"]);
  });
});

describe("/api/recipes/[id]", () => {
  it("PATCH throws if recipe does not exist (prisma update before existence check)", async () => {
    await expect(
      patchRecipe(makeReq({ frequency: "RARE" }), {
        params: { id: "missing" },
      }),
    ).rejects.toThrow("Record not found");
  });

  it("PATCH updates frequency and returns recipes", async () => {
    const createRes = await postRecipes(makeReq({ name: "Chili", frequency: "REGULAR" }));
    const created = await createRes.json();
    const chiliId = created.recipes.find((r: any) => r.name === "Chili").id;

    const res = await patchRecipe(makeReq({ frequency: "RARE" }), {
      params: { id: chiliId },
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    const chili = json.recipes.find((r: any) => r.id === chiliId);
    expect(chili.frequency).toBe("RARE");
  });
});
