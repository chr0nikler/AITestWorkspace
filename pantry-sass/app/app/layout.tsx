import type { ReactNode } from "react";
import Link from "next/link";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 p-4 hidden md:flex flex-col">
        <div className="mb-6">
          <Link href="/" className="text-lg font-semibold">
            Pantry SaaS
          </Link>
          <p className="text-xs text-slate-400 mt-1">Single-user prototype</p>
        </div>
        <nav className="flex-1 space-y-1 text-sm">
          <Link href="/app" className="block px-2 py-1 rounded hover:bg-slate-800">
            Overview
          </Link>
          <Link
            href="/app/pantry"
            className="block px-2 py-1 rounded hover:bg-slate-800"
          >
            Pantry
          </Link>
          <Link
            href="/app/recipes"
            className="block px-2 py-1 rounded hover:bg-slate-800"
          >
            Recipes
          </Link>
          <Link
            href="/app/planner"
            className="block px-2 py-1 rounded hover:bg-slate-800"
          >
            What can I cook?
          </Link>
        </nav>
        <div className="pt-4 mt-4 border-t border-slate-800 text-xs text-slate-500">
          No accounts yet. Data is local to this environment.
        </div>
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="md:hidden px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <Link href="/" className="font-semibold">
            Pantry SaaS
          </Link>
        </header>
        <main className="flex-1 p-4 md:p-6 max-w-5xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
