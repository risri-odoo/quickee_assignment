import { Link } from 'react-router'
import { formatINR } from '../lib/format'
import { FREE_DELIVERY_THRESHOLD, useBagCount } from '../store/bagStore'

export function Header() {
  // Subscribes only to the count, so the header re-renders only when the count changes.
  const count = useBagCount()
  const bagLabel = `Bag, ${count} ${count === 1 ? 'item' : 'items'}`

  return (
    <header className="sticky top-0 z-30 print:hidden border-b-2 border-ink bg-cream">
      {/* Promo strip. The threshold comes from the store so the copy can't drift from the rule. */}
      <p className="bg-ink px-4 py-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-cream sm:text-xs sm:tracking-widest">
        Free delivery over {formatINR(FREE_DELIVERY_THRESHOLD)} · 7-day returns
      </p>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link
          to="/"
          className="flex min-h-11 items-center gap-2 font-display text-xl tracking-tight sm:text-2xl"
        >
          <span
            aria-hidden="true"
            className="inline-block -rotate-6 border-2 border-ink bg-tomato px-1.5 leading-none shadow-hard-sm"
          >
            K
          </span>
          KICKBACK
        </Link>

        <Link to="/bag" aria-label={bagLabel} className="btn relative bg-paper px-3">
          <BagIcon />
          <span className="hidden sm:inline">Bag</span>
          {/* aria-hidden: the link's aria-label already reads the count out. */}
          <span
            aria-hidden="true"
            className="absolute -top-2.5 -right-2.5 grid min-h-6 min-w-6 place-items-center rounded-full border-2 border-ink bg-tomato px-1 text-xs font-bold"
          >
            {count}
          </span>
        </Link>
      </div>
    </header>
  )
}

function BagIcon() {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="square"
    >
      <path d="M4 8h16l-1 13H5L4 8Z" />
      <path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2" />
    </svg>
  )
}
