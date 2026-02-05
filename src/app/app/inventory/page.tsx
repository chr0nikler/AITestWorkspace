import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { prisma } from '@/lib/prisma';
import { consumeBatchAction } from './consume/actions';
import { restockBatchAction } from './restock/actions';

export default async function InventoryPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) redirect('/setup');

  const batches = await prisma.inventoryBatch.findMany({
    where: { organizationId: orgId },
    include: { item: true, location: true },
    orderBy: [{ createdAt: 'desc' }],
    take: 200,
  });

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1 className="h1">Inventory</h1>
        <Link className="btn btnPrimary" href="/app/inventory/new">
          Add batch
        </Link>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Location</th>
            <th>Qty</th>
            <th>Expiry</th>
            <th style={{ width: 240 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {batches.map((b) => (
            <tr key={b.id}>
              <td>{b.item.name}</td>
              <td>{b.location.name}</td>
              <td>
                {b.quantity} {String(b.unit).toLowerCase()}
              </td>
              <td>{b.expiryDate ? b.expiryDate.toISOString().slice(0, 10) : <span className="muted">—</span>}</td>
              <td>
                <div className="actions">
                  <form action={consumeBatchAction}>
                    <input type="hidden" name="batchId" value={b.id} />
                    <input type="hidden" name="redirectTo" value="/app/inventory" />
                    <input
                      name="quantity"
                      type="number"
                      step="0.01"
                      min={0}
                      placeholder="Qty"
                      style={{ width: 90 }}
                      required
                    />
                    <button className="btn" type="submit">
                      Consume
                    </button>
                  </form>

                  <form action={restockBatchAction}>
                    <input type="hidden" name="batchId" value={b.id} />
                    <input type="hidden" name="redirectTo" value="/app/inventory" />
                    <input
                      name="quantity"
                      type="number"
                      step="0.01"
                      min={0}
                      placeholder="Qty"
                      style={{ width: 90 }}
                      required
                    />
                    <button className="btn" type="submit">
                      Restock
                    </button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
