import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

async function getOrCreateDefaultUser() {
  let user = await prisma.user.findFirst();
  if (!user) {
    user = await prisma.user.create({ data: {} });
  }
  return user;
}

export async function GET() {
  const user = await getOrCreateDefaultUser();
  const recipes = await prisma.recipe.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ recipes });
}

export async function POST(req: NextRequest) {
  const user = await getOrCreateDefaultUser();
  const body = await req.json();
  const { name, frequency } = body as {
    name: string;
    frequency?: string;
  };

  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  await prisma.recipe.create({
    data: {
      userId: user.id,
      name,
      frequency: typeof frequency === "string" ? frequency : "REGULAR",
    },
  });

  const recipes = await prisma.recipe.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ recipes });
}
