import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="max-w-2xl text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
          Know your pantry. Love your go-to recipes.
        </h1>
        <p className="text-slate-300">
          Pantry SaaS helps you separate true essentials from nice-to-haves and
          ties everything directly to your real cooking habits.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-4">
          <Link
            href="/app"
            className="px-6 py-3 rounded-md bg-primary-500 hover:bg-primary-400 text-white font-medium"
          >
            Open my pantry
          </Link>
        </div>
        <p className="text-xs text-slate-500 mt-6">
          Single-user prototype. No login, your data lives in a local SQLite
          file.
        </p>
      </div>
    </main>
  );
}
