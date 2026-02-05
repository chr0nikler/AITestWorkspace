import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

export default async function SetupPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h1 className="h1">Setup</h1>
      <p className="muted">Create your household organization.</p>
      <form className="form" action="/api/setup" method="post">
        <div className="field">
          <label htmlFor="orgName">Organization name</label>
          <input id="orgName" name="orgName" required placeholder="e.g. Smith Household" />
        </div>
        <button className="btn btnPrimary" type="submit">
          Create
        </button>
      </form>
    </div>
  );
}
