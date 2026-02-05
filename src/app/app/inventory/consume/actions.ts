'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { TransactionType } from '@prisma/client';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { prisma } from '@/lib/prisma';

const Schema = z.object({
  batchId: z.string().min(1),
  quantity: z
    .string()
    .transform((v) => Number(v))
    .refine((n) => Number.isFinite(n) && n > 0),
  redirectTo: z.string().optional(),
});

export async function consumeBatchAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) redirect('/setup');

  const parsed = Schema.safeParse({
    batchId: String(formData.get('batchId') ?? ''),
    quantity: String(formData.get('quantity') ?? ''),
    redirectTo: String(formData.get('redirectTo') ?? '') || undefined,
  });

  const redirectTo = parsed.success && parsed.data.redirectTo ? parsed.data.redirectTo : '/app/inventory';
  if (!parsed.success) redirect(redirectTo);

  const batch = await prisma.inventoryBatch.findFirst({ where: { id: parsed.data.batchId, organizationId: orgId } });
  if (!batch) redirect(redirectTo);

  const newQty = Math.max(0, batch.quantity - parsed.data.quantity);

  await prisma.$transaction([
    prisma.inventoryBatch.update({ where: { id: batch.id }, data: { quantity: newQty } }),
    prisma.transaction.create({
      data: {
        organizationId: orgId,
        batchId: batch.id,
        type: TransactionType.CONSUME,
        quantityDelta: -parsed.data.quantity,
        createdById: user.id,
      },
    }),
  ]);

  redirect(redirectTo);
}
