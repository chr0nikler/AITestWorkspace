import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) redirect('/setup');

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div>
            <div className="muted" style={{ fontSize: 12 }}>
              Signed in as {user.email}
            </div>
            <div className="row" style={{ gap: 10, marginTop: 8 }}>
              <Link className="btn" href="/app">
                Dashboard
              </Link>
              <Link className="btn" href="/app/locations">
                Locations
              </Link>
              <Link className="btn" href="/app/items">
                Items
              </Link>
              <Link className="btn" href="/app/inventory">
                Inventory
              </Link>
              <Link className="btn" href="/app/shopping-list">
                Shopping List
              </Link>
            </div>
          </div>
          <form action="/api/auth/logout" method="post">
            <button className="btn" type="submit">
              Logout
            </button>
          </form>
        </div>
      </div>
      {children}
      <div className="card">
        <div className="muted" style={{ fontSize: 12 }}>
          Org: {orgId}
        </div>
      </div>
    </div>
  );
}
