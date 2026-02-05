import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { prisma } from '@/lib/prisma';

export default async function LocationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) redirect('/setup');

  const location = await prisma.location.findFirst({ where: { id, organizationId: orgId } });
  if (!location) notFound();

  const batches = await prisma.inventoryBatch.findMany({
    where: { organizationId: orgId, locationId: location.id, quantity: { gt: 0 } },
    include: { item: true },
    orderBy: [{ item: { name: 'asc' } }, { createdAt: 'desc' }],
  });

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1 className="h1">{location.name}</h1>
          <div className="muted">Active batches: {batches.length}</div>
        </div>
        <Link className="btn" href="/app/locations">
          Back
        </Link>
      </div>

      <table className="table" style={{ marginTop: 12 }}>
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Expiry</th>
          </tr>
        </thead>
        <tbody>
          {batches.map((b) => (
            <tr key={b.id}>
              <td>{b.item.name}</td>
              <td>
                {b.quantity} {String(b.unit).toLowerCase()}
              </td>
              <td>{b.expiryDate ? b.expiryDate.toISOString().slice(0, 10) : <span className="muted">—</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
