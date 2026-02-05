import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { prisma } from '@/lib/prisma';
import { generateShoppingListAction } from './shopping-list/generate/actions';

function daysUntil(d: Date) {
  const ms = d.getTime() - Date.now();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) return null;

  const [expiringBatches, belowPar] = await Promise.all([
    prisma.inventoryBatch.findMany({
      where: {
        organizationId: orgId,
        quantity: { gt: 0 },
        expiryDate: { not: null },
      },
      include: { item: true, location: true },
      orderBy: { expiryDate: 'asc' },
      take: 10,
    }),
    prisma.parLevel.findMany({
      where: { organizationId: orgId },
      include: { item: true, location: true },
      orderBy: { item: { name: 'asc' } },
    }),
  ]);

  const totals = await prisma.inventoryBatch.groupBy({
    by: ['itemId', 'locationId', 'unit'],
    where: { organizationId: orgId },
    _sum: { quantity: true },
  });

  const key = (itemId: string, locationId: string, unit: string) => `${itemId}::${locationId}::${unit}`;
  const totalMap = new Map<string, number>();
  for (const t of totals) {
    totalMap.set(key(t.itemId, t.locationId, t.unit), t._sum.quantity ?? 0);
  }

  const belowParRows = belowPar
    .map((p) => {
      const current = totalMap.get(key(p.itemId, p.locationId, p.unit)) ?? 0;
      return { p, current };
    })
    .filter((x) => x.current < x.p.minQuantity);

  const expiringSoon = expiringBatches
    .filter((b) => b.expiryDate)
    .map((b) => ({ b, days: daysUntil(b.expiryDate as Date) }));

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="card">
        <h1 className="h1">Dashboard</h1>
        <div className="row">
          <Link className="btn" href="/app/inventory/new">
            Add inventory batch
          </Link>
          <Link className="btn" href="/app/items/new">
            Add item
          </Link>
          <Link className="btn" href="/app/locations/new">
            Add location
          </Link>
          <form action={generateShoppingListAction}>
            <button className="btn btnPrimary" type="submit">
              Generate shopping list
            </button>
          </form>
        </div>
      </div>

      <div className="card">
        <h2 className="h2">Expiring soon</h2>
        {expiringSoon.length === 0 ? (
          <div className="muted">No expiry dates set (or nothing expiring soon).</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Location</th>
                <th>Qty</th>
                <th>Expiry</th>
              </tr>
            </thead>
            <tbody>
              {expiringSoon.map(({ b, days }) => {
                const cls = days <= 0 ? 'badge badgeBad' : days <= 14 ? 'badge badgeWarn' : 'badge';
                return (
                  <tr key={b.id}>
                    <td>{b.item.name}</td>
                    <td>{b.location.name}</td>
                    <td>
                      {b.quantity} {String(b.unit).toLowerCase()}
                    </td>
                    <td>
                      <span className={cls}>
                        {b.expiryDate?.toISOString().slice(0, 10)} ({days}d)
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2 className="h2">Below par</h2>
        {belowParRows.length === 0 ? (
          <div className="muted">Everything is at/above par.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Location</th>
                <th>Current</th>
                <th>Par</th>
              </tr>
            </thead>
            <tbody>
              {belowParRows.map(({ p, current }) => (
                <tr key={p.id}>
                  <td>{p.item.name}</td>
                  <td>{p.location.name}</td>
                  <td>
                    {current} {String(p.unit).toLowerCase()}
                  </td>
                  <td>
                    {p.minQuantity} {String(p.unit).toLowerCase()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
