'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { Unit } from '@prisma/client';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { prisma } from '@/lib/prisma';

const Schema = z.object({
  name: z.string().min(2).max(80),
  category: z.string().max(80).optional(),
  defaultUnit: z.nativeEnum(Unit),
  defaultShelfLifeDays: z
    .string()
    .optional()
    .transform((v) => (v && v.length ? Number(v) : null))
    .refine((v) => v === null || (Number.isFinite(v) && v > 0), 'invalid'),
});

export async function createItemAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) redirect('/setup');

  const parsed = Schema.safeParse({
    name: String(formData.get('name') ?? ''),
    category: String(formData.get('category') ?? '').trim() || undefined,
    defaultUnit: String(formData.get('defaultUnit') ?? '') as Unit,
    defaultShelfLifeDays: String(formData.get('defaultShelfLifeDays') ?? ''),
  });

  if (!parsed.success) redirect('/app/items/new?error=Invalid%20input');

  try {
    await prisma.item.create({
      data: {
        organizationId: orgId,
        name: parsed.data.name,
        category: parsed.data.category,
        defaultUnit: parsed.data.defaultUnit,
        defaultShelfLifeDays: parsed.data.defaultShelfLifeDays ?? null,
      },
    });
  } catch {
    redirect('/app/items/new?error=Item%20already%20exists');
  }

  redirect('/app/items');
}
