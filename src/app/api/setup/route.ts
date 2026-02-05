import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { MembershipRole, Unit } from '@prisma/client';

const Schema = z.object({
  orgName: z.string().min(2).max(80),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.redirect(new URL('/login', req.url));

  const form = await req.formData();
  const parsed = Schema.safeParse({ orgName: String(form.get('orgName') ?? '') });
  if (!parsed.success) {
    return NextResponse.redirect(new URL('/setup', req.url));
  }

  const org = await prisma.organization.create({
    data: {
      name: parsed.data.orgName,
      memberships: {
        create: {
          userId: user.id,
          role: MembershipRole.OWNER,
        },
      },
      locations: {
        create: [{ name: 'Pantry' }, { name: 'Freezer' }],
      },
      items: {
        create: [
          { name: 'Rice', category: 'Grains', defaultUnit: Unit.KG, defaultShelfLifeDays: 365 },
          { name: 'Canned beans', category: 'Canned goods', defaultUnit: Unit.COUNT, defaultShelfLifeDays: 730 },
        ],
      },
    },
  });

  return NextResponse.redirect(new URL('/app', req.url));
}
