'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { TransactionType, Unit } from '@prisma/client';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { prisma } from '@/lib/prisma';

const Schema = z.object({
  itemId: z.string().min(1),
  locationId: z.string().min(1),
  quantity: z
    .string()
    .transform((v) => Number(v))
    .refine((n) => Number.isFinite(n) && n >= 0),
  unit: z.nativeEnum(Unit),
  purchaseDate: z.string().optional(),
  expiryDate: z.string().optional(),
  note: z.string().max(200).optional(),
});

function parseDate(value?: string) {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const d = new Date(trimmed);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function createInventoryBatchAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) redirect('/setup');

  const parsed = Schema.safeParse({
    itemId: String(formData.get('itemId') ?? ''),
    locationId: String(formData.get('locationId') ?? ''),
    quantity: String(formData.get('quantity') ?? ''),
    unit: String(formData.get('unit') ?? '') as Unit,
    purchaseDate: String(formData.get('purchaseDate') ?? ''),
    expiryDate: String(formData.get('expiryDate') ?? ''),
    note: String(formData.get('note') ?? '').trim() || undefined,
  });

  if (!parsed.success) redirect('/app/inventory/new?error=Invalid%20input');

  const purchaseDate = parseDate(parsed.data.purchaseDate);
  const expiryDate = parseDate(parsed.data.expiryDate);

  await prisma.inventoryBatch.create({
    data: {
      organizationId: orgId,
      itemId: parsed.data.itemId,
      locationId: parsed.data.locationId,
      quantity: parsed.data.quantity,
      unit: parsed.data.unit,
      purchaseDate,
      expiryDate,
      note: parsed.data.note,
      transactions: {
        create: {
          organizationId: orgId,
          type: TransactionType.RESTOCK,
          quantityDelta: parsed.data.quantity,
          createdById: user.id,
        },
      },
    },
  });

  redirect('/app/inventory');
}
