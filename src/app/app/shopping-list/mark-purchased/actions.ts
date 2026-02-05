'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { ShoppingListItemStatus } from '@prisma/client';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { prisma } from '@/lib/prisma';

const Schema = z.object({ shoppingListItemId: z.string().min(1) });

export async function markPurchasedAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) redirect('/setup');

  const parsed = Schema.safeParse({ shoppingListItemId: String(formData.get('shoppingListItemId') ?? '') });
  if (!parsed.success) redirect('/app/shopping-list');

  await prisma.shoppingListItem.updateMany({
    where: { id: parsed.data.shoppingListItemId, organizationId: orgId },
    data: { status: ShoppingListItemStatus.PURCHASED },
  });

  redirect('/app/shopping-list');
}
