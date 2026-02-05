import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect('/app');

  const { error } = await searchParams;

  return (
    <div className="card" style={{ maxWidth: 480 }}>
      <h1 className="h1">Login</h1>
      <form className="form" action="/api/auth/login" method="post">
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required />
        </div>
        {error ? <div className="error">{error}</div> : null}
        <button className="btn btnPrimary" type="submit">
          Login
        </button>
      </form>
    </div>
  );
}
