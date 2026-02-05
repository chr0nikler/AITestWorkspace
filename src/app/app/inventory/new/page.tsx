import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { prisma } from '@/lib/prisma';
import { UNIT_OPTIONS } from '@/lib/units';
import { createInventoryBatchAction } from './actions';

export default async function NewInventoryBatchPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) redirect('/setup');

  const [items, locations] = await Promise.all([
    prisma.item.findMany({ where: { organizationId: orgId }, orderBy: { name: 'asc' } }),
    prisma.location.findMany({ where: { organizationId: orgId }, orderBy: { name: 'asc' } }),
  ]);

  const { error } = await searchParams;

  return (
    <div className="card" style={{ maxWidth: 720 }}>
      <h1 className="h1">Add inventory batch</h1>
      <form className="form" action={createInventoryBatchAction}>
        <div className="grid grid2">
          <div className="field">
            <label htmlFor="itemId">Item</label>
            <select id="itemId" name="itemId" required>
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="locationId">Location</label>
            <select id="locationId" name="locationId" required>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid2">
          <div className="field">
            <label htmlFor="quantity">Quantity</label>
            <input id="quantity" name="quantity" type="number" step="0.01" min={0} required />
          </div>
          <div className="field">
            <label htmlFor="unit">Unit</label>
            <select id="unit" name="unit" required defaultValue={UNIT_OPTIONS[0]?.value}>
              {UNIT_OPTIONS.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid2">
          <div className="field">
            <label htmlFor="purchaseDate">Purchase date</label>
            <input id="purchaseDate" name="purchaseDate" type="date" />
          </div>
          <div className="field">
            <label htmlFor="expiryDate">Expiry date</label>
            <input id="expiryDate" name="expiryDate" type="date" />
          </div>
        </div>

        <div className="field">
          <label htmlFor="note">Note</label>
          <input id="note" name="note" placeholder="optional" />
        </div>

        {error ? <div className="error">{error}</div> : null}
        <button className="btn btnPrimary" type="submit">
          Create
        </button>
      </form>
    </div>
  );
}
