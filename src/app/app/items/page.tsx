import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getDefaultOrganizationIdForUser } from '@/lib/org';
import { prisma } from '@/lib/prisma';

export default async function ItemsPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const orgId = await getDefaultOrganizationIdForUser(user.id);
  if (!orgId) redirect('/setup');

  const items = await prisma.item.findMany({
    where: { organizationId: orgId },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1 className="h1">Items</h1>
        <Link className="btn btnPrimary" href="/app/items/new">
          Add
        </Link>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Default unit</th>
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td>{i.name}</td>
              <td>{i.category ?? <span className="muted">—</span>}</td>
              <td>{String(i.defaultUnit).toLowerCase()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
