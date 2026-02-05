'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { prisma } from '@/lib/prisma';

const Schema = z.object({
  name: z.string().min(2).max(60),
});

export async function createLocationAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) redirect('/setup');

  const parsed = Schema.safeParse({ name: String(formData.get('name') ?? '') });
  if (!parsed.success) redirect('/app/locations/new?error=Invalid%20name');

  try {
    await prisma.location.create({
      data: {
        organizationId: orgId,
        name: parsed.data.name,
      },
    });
  } catch {
    redirect('/app/locations/new?error=Name%20already%20exists');
  }

  redirect('/app/locations');
}
