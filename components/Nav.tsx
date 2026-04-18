import Link from "next/link";

export default function Nav() {
  return (
    <header className="border-b border-ink-300/30 bg-white">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-semibold tracking-tight text-ink-900">derm_ref</span>
          <span className="text-xs text-ink-500">dermatology reference · alpha</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/conditions" className="text-ink-700 hover:text-accent-600">Conditions</Link>
          <Link href="/body" className="text-ink-700 hover:text-accent-600">Body</Link>
          <Link href="/atlas" className="text-ink-700 hover:text-accent-600">Atlas</Link>
          <Link href="/about" className="text-ink-700 hover:text-accent-600">About</Link>
        </nav>
      </div>
    </header>
  );
}
