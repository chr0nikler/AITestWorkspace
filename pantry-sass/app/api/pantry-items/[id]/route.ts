import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const { id } = params;
  const body = await req.json();

  const { essentialLevel } = body as { essentialLevel?: string };

  await prisma.pantryItem.update({
    where: { id },
    data: {
      ...(essentialLevel && { essentialLevel }),
    },
  });

  // Fetch all active items from the same pantry as the updated item
  const updated = await prisma.pantryItem.findUnique({ where: { id } });
  if (!updated) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }

  const items = await prisma.pantryItem.findMany({
    where: { pantryId: updated.pantryId, active: true },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ items });
}
