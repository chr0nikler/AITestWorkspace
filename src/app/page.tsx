import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="grid">
      <div className="card">
        <h1 className="h1">Bulk Pantry Manager (v0)</h1>
        <p className="muted">
          Track bulk pantry inventory, expiry dates, par levels, and generate a shopping list.
        </p>
        <div className="actions">
          <Link className="btn btnPrimary" href="/app">
            Open app
          </Link>
          <Link className="btn" href="/login">
            Login
          </Link>
        </div>
      </div>
      <div className="card">
        <h2 className="h2">Demo</h2>
        <p className="muted">
          After seeding the database, login with <code>demo@pantry.local</code> / <code>demo1234</code>.
        </p>
      </div>
    </div>
  );
}
