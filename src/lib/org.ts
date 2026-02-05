import { prisma } from '@/lib/prisma';

export async function getUserOrganizations(userId: string) {
  return prisma.organization.findMany({
    where: {
      memberships: {
        some: {
          userId,
        },
      },
    },
    orderBy: { name: 'asc' },
  });
}

export async function getDefaultOrganizationIdForUser(userId: string) {
  const membership = await prisma.membership.findFirst({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    select: { organizationId: true },
  });

  return membership?.organizationId ?? null;
}

export async function requireOrgMembership(userId: string, organizationId: string) {
  const m = await prisma.membership.findUnique({
    where: { userId_organizationId: { userId, organizationId } },
  });
  return m;
}
