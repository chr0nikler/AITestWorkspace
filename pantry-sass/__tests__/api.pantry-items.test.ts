import { POST as postPantryItems, GET as getPantryItems } from "../app/api/pantry-items/route";
import { PATCH as patchPantryItem } from "../app/api/pantry-items/[id]/route";

jest.mock("@/lib/db", () => {
  const state = {
    user: null as null | { id: string },
    pantry: null as null | { id: string; userId: string },
    items: [] as Array<{
      id: string;
      pantryId: string;
      name: string;
      category: string;
      essentialLevel: string;
      active: boolean;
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
    pantry: {
      findFirst: jest.fn(async ({ where }: any) => {
        if (!state.pantry || state.pantry.userId !== where.userId) return null;
        return state.pantry;
      }),
      create: jest.fn(async ({ data }: any) => {
        state.pantry = { id: "pantry_1", userId: data.userId };
        return state.pantry;
      }),
    },
    pantryItem: {
      findMany: jest.fn(async ({ where, orderBy }: any) => {
        const results = state.items
          .filter(
            (i) =>
              i.pantryId === where.pantryId &&
              (where.active === undefined || i.active === where.active),
          )
          .slice();

        if (orderBy?.name === "asc") {
          results.sort((a, b) => a.name.localeCompare(b.name));
        }

        return results;
      }),
      create: jest.fn(async ({ data }: any) => {
        const id = `item_${state.items.length + 1}`;
        const item = {
          id,
          pantryId: data.pantryId,
          name: data.name,
          category: data.category,
          essentialLevel: data.essentialLevel,
          active: true,
        };
        state.items.push(item);
        return item;
      }),
      update: jest.fn(async ({ where, data }: any) => {
        const idx = state.items.findIndex((i) => i.id === where.id);
        if (idx === -1) {
          throw new Error("Record not found");
        }
        state.items[idx] = { ...state.items[idx], ...data };
        return state.items[idx];
      }),
      findUnique: jest.fn(async ({ where }: any) => {
        return state.items.find((i) => i.id === where.id) ?? null;
      }),
    },
  };

  return { prisma };
});

type MockReqBody = any;
const makeReq = (body: MockReqBody) =>
  ({
    json: async () => body,
  }) as any;

describe("/api/pantry-items", () => {
  it("GET returns items array", async () => {
    const res = await getPantryItems();
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json).toEqual({ items: [] });
  });

  it("POST validates name", async () => {
    const res = await postPantryItems(makeReq({}));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json).toEqual({ error: "Name is required" });
  });

  it("POST creates an item and returns sorted active items", async () => {
    await postPantryItems(
      makeReq({ name: "Zucchini", category: "Veg", essentialLevel: "ESSENTIAL" }),
    );
    const res = await postPantryItems(
      makeReq({ name: "Apple", category: "Fruit", essentialLevel: "UNSURE" }),
    );

    const json = await res.json();
    expect(json.items.map((i: any) => i.name)).toEqual(["Apple", "Zucchini"]);
  });
});

describe("/api/pantry-items/[id]", () => {
  it("PATCH throws if item does not exist (prisma update before existence check)", async () => {
    await expect(
      patchPantryItem(makeReq({ essentialLevel: "ESSENTIAL" }), {
        params: { id: "missing" },
      }),
    ).rejects.toThrow("Record not found");
  });

  it("PATCH updates essentialLevel and returns items", async () => {
    const createRes = await postPantryItems(
      makeReq({ name: "Rice", category: "Dry", essentialLevel: "UNSURE" }),
    );
    const created = await createRes.json();
    const riceId = created.items.find((i: any) => i.name === "Rice").id;

    const res = await patchPantryItem(makeReq({ essentialLevel: "ESSENTIAL" }), {
      params: { id: riceId },
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    const rice = json.items.find((i: any) => i.id === riceId);
    expect(rice.essentialLevel).toBe("ESSENTIAL");
  });
});
