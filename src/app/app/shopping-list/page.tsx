import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { prisma } from '@/lib/prisma';
import { generateShoppingListAction } from './generate/actions';
import { markPurchasedAction } from './mark-purchased/actions';

export default async function ShoppingListPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) redirect('/setup');

  const list = await prisma.shoppingList.findFirst({
    where: { organizationId: orgId },
    orderBy: { createdAt: 'desc' },
    include: { items: { include: { item: true }, orderBy: { createdAt: 'asc' } } },
  });

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1 className="h1">Shopping list</h1>
          <div className="muted">Generated from below-par items.</div>
        </div>
        <form action={generateShoppingListAction}>
          <button className="btn btnPrimary" type="submit">
            Regenerate
          </button>
        </form>
      </div>

      {!list ? (
        <div className="muted" style={{ marginTop: 12 }}>
          No shopping list yet. Click Regenerate.
        </div>
      ) : list.items.length === 0 ? (
        <div className="muted" style={{ marginTop: 12 }}>
          Nothing to buy.
        </div>
      ) : (
        <table className="table" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Status</th>
              <th style={{ width: 160 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.items.map((li) => (
              <tr key={li.id}>
                <td>{li.item.name}</td>
                <td>
                  {li.quantity} {String(li.unit).toLowerCase()}
                </td>
                <td>{li.status}</td>
                <td>
                  <form action={markPurchasedAction}>
                    <input type="hidden" name="shoppingListItemId" value={li.id} />
                    <button className="btn" type="submit" disabled={li.status === 'PURCHASED'}>
                      Mark purchased
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
