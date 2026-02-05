import type { Metadata } from 'next';
import Link from 'next/link';
import './styles.css';

export const metadata: Metadata = {
  title: 'Bulk Pantry Manager',
  description: 'Bulk pantry management v0',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="header">
          <div className="container headerInner">
            <Link href="/" className="brand">
              Bulk Pantry
            </Link>
            <nav className="nav">
              <Link href="/app">App</Link>
              <Link href="/login">Login</Link>
            </nav>
          </div>
        </header>
        <main className="container main">{children}</main>
      </body>
    </html>
  );
}
