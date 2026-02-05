import Link from "next/link";

export default function AppHome() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Your pantry at a glance</h1>
      <p className="text-slate-300 text-sm max-w-xl">
        Start by defining what&apos;s truly essential in your pantry, then connect
        those items to your go-to recipes. This prototype keeps everything local
        and focused on your cooking habits.
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        <Link
          href="/app/pantry"
          className="border border-slate-800 rounded-lg p-4 hover:border-primary-500 transition-colors"
        >
          <h2 className="font-medium mb-1">Pantry</h2>
          <p className="text-xs text-slate-400">
            Define essentials vs nice-to-haves and keep quantities up to date.
          </p>
        </Link>
        <Link
          href="/app/recipes"
          className="border border-slate-800 rounded-lg p-4 hover:border-primary-500 transition-colors"
        >
          <h2 className="font-medium mb-1">Recipes</h2>
          <p className="text-xs text-slate-400">
            Mark recipes as go-to, occasional, or once-in-a-blue-moon.
          </p>
        </Link>
        <Link
          href="/app/planner"
          className="border border-slate-800 rounded-lg p-4 hover:border-primary-500 transition-colors"
        >
          <h2 className="font-medium mb-1">What can I cook?</h2>
          <p className="text-xs text-slate-400">
            See which go-to recipes your pantry can cover right now.
          </p>
        </Link>
      </div>
    </div>
  );
}
