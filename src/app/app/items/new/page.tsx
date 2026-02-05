import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { UNIT_OPTIONS } from '@/lib/units';
import { createItemAction } from './actions';

export default async function NewItemPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) redirect('/setup');

  const { error } = await searchParams;

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h1 className="h1">Add item</h1>
      <form className="form" action={createItemAction}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" required placeholder="e.g. Flour" />
        </div>
        <div className="field">
          <label htmlFor="category">Category</label>
          <input id="category" name="category" placeholder="e.g. Baking" />
        </div>
        <div className="field">
          <label htmlFor="defaultUnit">Default unit</label>
          <select id="defaultUnit" name="defaultUnit" defaultValue={UNIT_OPTIONS[0]?.value}>
            {UNIT_OPTIONS.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="defaultShelfLifeDays">Default shelf life (days)</label>
          <input id="defaultShelfLifeDays" name="defaultShelfLifeDays" type="number" min={1} />
        </div>
        {error ? <div className="error">{error}</div> : null}
        <button className="btn btnPrimary" type="submit">
          Create
        </button>
      </form>
    </div>
  );
}
