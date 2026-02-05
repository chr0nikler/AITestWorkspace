import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const { id } = params;
  const body = await req.json();

  const { frequency } = body as { frequency?: string };

  await prisma.recipe.update({
    where: { id },
    data: {
      ...(typeof frequency === "string" && { frequency }),
    },
  });

  const recipe = await prisma.recipe.findUnique({ where: { id } });
  if (!recipe) {
    return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
  }

  const recipes = await prisma.recipe.findMany({
    where: { userId: recipe.userId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ recipes });
}
