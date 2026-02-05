'use server';

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { prisma } from '@/lib/prisma';

export async function generateShoppingListAction() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) redirect('/setup');

  const parLevels = await prisma.parLevel.findMany({
    where: { organizationId: orgId },
  });

  const totals = await prisma.inventoryBatch.groupBy({
    by: ['itemId', 'locationId', 'unit'],
    where: { organizationId: orgId },
    _sum: { quantity: true },
  });

  const key = (itemId: string, locationId: string, unit: string) => `${itemId}::${locationId}::${unit}`;
  const totalMap = new Map<string, number>();
  for (const t of totals) totalMap.set(key(t.itemId, t.locationId, t.unit), t._sum.quantity ?? 0);

  const needed = parLevels
    .map((p) => {
      const current = totalMap.get(key(p.itemId, p.locationId, p.unit)) ?? 0;
      const qty = Math.max(0, p.minQuantity - current);
      return { itemId: p.itemId, quantity: qty, unit: p.unit };
    })
    .filter((x) => x.quantity > 0);

  await prisma.$transaction(async (tx) => {
    const list = await tx.shoppingList.create({
      data: {
        organizationId: orgId,
        name: `Shopping list ${new Date().toISOString().slice(0, 10)}`,
      },
    });

    if (needed.length) {
      await tx.shoppingListItem.createMany({
        data: needed.map((n) => ({
          shoppingListId: list.id,
          organizationId: orgId,
          itemId: n.itemId,
          quantity: n.quantity,
          unit: n.unit,
        })),
      });
    }
  });

  redirect('/app/shopping-list');
}
