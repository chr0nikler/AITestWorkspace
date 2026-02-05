import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// In this prototype, we assume a single user and single default pantry.
async function getOrCreateDefaultPantry() {
  let user = await prisma.user.findFirst();
  if (!user) {
    user = await prisma.user.create({ data: {} });
  }

  let pantry = await prisma.pantry.findFirst({ where: { userId: user.id } });
  if (!pantry) {
    pantry = await prisma.pantry.create({
      data: {
        name: "My Pantry",
        userId: user.id,
      },
    });
  }
  return pantry;
}

export async function GET() {
  const pantry = await getOrCreateDefaultPantry();
  const items = await prisma.pantryItem.findMany({
    where: { pantryId: pantry.id, active: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const pantry = await getOrCreateDefaultPantry();
  const body = await req.json();
  const { name, category, essentialLevel } = body as {
    name: string;
    category?: string;
    essentialLevel?: string;
  };

  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  await prisma.pantryItem.create({
    data: {
      pantryId: pantry.id,
      name,
      category: category || "General",
      essentialLevel: essentialLevel ?? "UNSURE",
    },
  });

  const items = await prisma.pantryItem.findMany({
    where: { pantryId: pantry.id, active: true },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ items });
}
