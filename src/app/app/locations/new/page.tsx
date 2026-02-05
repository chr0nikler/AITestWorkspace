import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { createLocationAction } from './actions';

export default async function NewLocationPage({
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
    <div className="card" style={{ maxWidth: 520 }}>
      <h1 className="h1">Add location</h1>
      <form className="form" action={createLocationAction}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" required placeholder="e.g. Garage shelf" />
        </div>
        {error ? <div className="error">{error}</div> : null}
        <button className="btn btnPrimary" type="submit">
          Create
        </button>
      </form>
    </div>
  );
}
