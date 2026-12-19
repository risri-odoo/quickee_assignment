import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { formatINR } from '../lib/format'
import { FREE_DELIVERY_THRESHOLD, useBagCount } from '../store/bagStore'
import { BagIcon } from './icons'

export function Header() {
  // Subscribes only to the count, so the header re-renders only when the count changes.
  const count = useBagCount()
  const bagLabel = `Bag, ${count} ${count === 1 ? 'item' : 'items'}`
  const bumpKey = useBumpOnIncrease(count)

  return (
    <header className="sticky top-0 z-30 print:hidden border-b-2 border-ink bg-cream">
      {/* Promo strip. The threshold comes from the store so the copy can't drift from the rule. */}
      <p className="bg-ink px-4 py-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-cream sm:text-xs sm:tracking-widest">
        Free delivery over {formatINR(FREE_DELIVERY_THRESHOLD)} · 7-day returns
      </p>

      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3"
      >
        <Link
          to="/"
          className="group flex min-h-11 items-center gap-2 font-display text-xl tracking-tight sm:text-2xl"
        >
          <span
            aria-hidden="true"
            className="stamp px-1.5 text-xl leading-none tracking-tight transition-transform group-hover:rotate-3 sm:text-2xl"
          >
            K
          </span>
          KICKBACK
        </Link>

        <Link to="/bag" aria-label={bagLabel} className="btn relative bg-paper px-3">
          <BagIcon />
          <span className="hidden sm:inline">Bag</span>
          {/* aria-hidden: the link's aria-label already reads the count out.
              A new `key` remounts the badge, which replays its bump animation. */}
          <span
            key={bumpKey}
            aria-hidden="true"
            className={`absolute -top-2.5 -right-2.5 grid min-h-6 min-w-6 place-items-center rounded-full border-2 border-ink bg-tomato px-1 text-xs font-bold ${bumpKey > 0 ? 'animate-bump' : ''}`}
          >
            {count}
          </span>
        </Link>
      </nav>
    </header>
  )
}

/**
 * Returns a number that goes up each time `value` increases (not when it drops,
 * and not on first load), to use as a React `key` that replays an animation.
 */
function useBumpOnIncrease(value: number) {
  const previous = useRef(value)
  const [bumpKey, setBumpKey] = useState(0)

  useEffect(() => {
    if (value > previous.current) setBumpKey((k) => k + 1)
    previous.current = value
  }, [value])

  return bumpKey
}
