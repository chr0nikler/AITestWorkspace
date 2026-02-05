import { PrismaClient, Unit, MembershipRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'demo@pantry.local';
  const password = 'demo1234';

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, name: 'Demo User', passwordHash },
  });

  const org = await prisma.organization.upsert({
    where: { id: 'demo-org' },
    update: { name: 'Demo Household' },
    create: { id: 'demo-org', name: 'Demo Household' },
  });

  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: user.id, organizationId: org.id } },
    update: { role: MembershipRole.OWNER },
    create: { userId: user.id, organizationId: org.id, role: MembershipRole.OWNER },
  });

  const pantry = await prisma.location.upsert({
    where: { organizationId_name: { organizationId: org.id, name: 'Pantry' } },
    update: {},
    create: { organizationId: org.id, name: 'Pantry' },
  });

  const freezer = await prisma.location.upsert({
    where: { organizationId_name: { organizationId: org.id, name: 'Freezer' } },
    update: {},
    create: { organizationId: org.id, name: 'Freezer' },
  });

  const rice = await prisma.item.upsert({
    where: { organizationId_name: { organizationId: org.id, name: 'Rice' } },
    update: {},
    create: {
      organizationId: org.id,
      name: 'Rice',
      category: 'Grains',
      defaultUnit: Unit.KG,
      defaultShelfLifeDays: 365,
    },
  });

  const beans = await prisma.item.upsert({
    where: { organizationId_name: { organizationId: org.id, name: 'Canned beans' } },
    update: {},
    create: {
      organizationId: org.id,
      name: 'Canned beans',
      category: 'Canned goods',
      defaultUnit: Unit.COUNT,
      defaultShelfLifeDays: 730,
    },
  });

  await prisma.inventoryBatch.create({
    data: {
      organizationId: org.id,
      itemId: rice.id,
      locationId: pantry.id,
      quantity: 10,
      unit: Unit.KG,
      purchaseDate: new Date(),
      expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 300),
      note: '25lb bag portioned into containers',
    },
  });

  await prisma.inventoryBatch.create({
    data: {
      organizationId: org.id,
      itemId: beans.id,
      locationId: pantry.id,
      quantity: 24,
      unit: Unit.COUNT,
      purchaseDate: new Date(),
      expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 500),
    },
  });

  await prisma.parLevel.upsert({
    where: { itemId_locationId: { itemId: rice.id, locationId: pantry.id } },
    update: { minQuantity: 5, unit: Unit.KG },
    create: {
      organizationId: org.id,
      itemId: rice.id,
      locationId: pantry.id,
      minQuantity: 5,
      unit: Unit.KG,
    },
  });

  await prisma.parLevel.upsert({
    where: { itemId_locationId: { itemId: beans.id, locationId: pantry.id } },
    update: { minQuantity: 12, unit: Unit.COUNT },
    create: {
      organizationId: org.id,
      itemId: beans.id,
      locationId: pantry.id,
      minQuantity: 12,
      unit: Unit.COUNT,
    },
  });

  console.log('Seeded demo user:', { email, password });
  console.log('Organization:', { id: org.id, name: org.name });
  console.log('Locations:', [pantry.name, freezer.name]);
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
