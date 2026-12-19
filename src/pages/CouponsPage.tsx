import { useId, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { CouponCard } from '../components/CouponCard'
import { COUPONS, evaluateCoupon, findCoupon, normaliseCode, type Coupon } from '../data/coupons'
import { formatINR } from '../lib/format'
import { useBagStore, useBagTotals } from '../store/bagStore'
import { showToast } from '../store/toastStore'

export function CouponsPage() {
  const navigate = useNavigate()
  const { subtotal } = useBagTotals() // coupons are judged on the same subtotal the bag uses
  const couponCode = useBagStore((s) => s.couponCode)
  const applyCoupon = useBagStore((s) => s.applyCoupon)

  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const inputId = useId()
  const errorId = useId()
  // The time is read once when the page opens. Reading it on every render would make
  // the output change "by itself" between renders, which React advises against.
  const [now] = useState(() => new Date())

  // Run every coupon through the same rule function, then split into two lists.
  const { available, unavailable } = useMemo(() => {
    const evaluated = COUPONS.map((coupon) => ({
      coupon,
      result: evaluateCoupon(coupon, subtotal, now),
    }))
    return {
      // Biggest saving first, so the "Best offer" is always at the top.
      available: evaluated
        .filter((e) => e.result.ok)
        .sort((a, b) => discountOf(b.result) - discountOf(a.result)),
      unavailable: evaluated.filter((e) => !e.result.ok),
    }
  }, [subtotal, now])

  const bestCode = available[0]?.coupon.code

  // Single exit point for applying: save the code, confirm, go back to the bag.
  const apply = (coupon: Coupon, discount: number) => {
    applyCoupon(coupon.code)
    showToast(`${coupon.code} applied. You save ${formatINR(discount)}`)
    navigate('/bag')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const code = normaliseCode(input)
    if (!code) return setError('Enter a coupon code.')

    const coupon = findCoupon(code)
    if (!coupon) return setError(`"${code}" isn't a valid code. Check the spelling?`)

    const result = evaluateCoupon(coupon, subtotal, now)
    if (!result.ok) return setError(`${code}: ${result.reason}.`)

    setError('')
    apply(coupon, result.discount)
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        to="/bag"
        className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm font-bold uppercase tracking-wider underline decoration-2 underline-offset-4"
      >
        <span aria-hidden="true">←</span> Back to bag
      </Link>

      <h1 className="font-display text-4xl leading-none uppercase sm:text-5xl">
        Coupons<span className="text-tomato">.</span>
      </h1>
      <p className="mt-2 text-muted">
        Bag value after discounts: <strong className="text-ink">{formatINR(subtotal)}</strong>.
        One coupon per order.
      </p>

      {/* noValidate: we show our own friendly messages instead of the browser's popups. */}
      <form onSubmit={handleSubmit} noValidate className="mt-6 mb-10">
        <label htmlFor={inputId} className="mb-1.5 block text-xs font-bold tracking-wider uppercase">
          Have a code?
        </label>
        <div className="flex gap-2">
          <input
            id={inputId}
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              if (error) setError('') // clear the error as soon as they start fixing it
            }}
            placeholder="e.g. KICK200"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-invalid={error !== ''}
            aria-describedby={errorId}
            className="min-h-11 min-w-0 flex-1 border-2 border-ink bg-paper px-3 font-mono font-bold uppercase shadow-hard-sm placeholder:font-body placeholder:font-normal placeholder:normal-case placeholder:text-muted aria-invalid:border-tomato"
          />
          <button type="submit" className="btn bg-tomato">
            Apply
          </button>
        </div>
        {/* Always rendered so aria-live announces the message when it appears. */}
        <p id={errorId} aria-live="polite" className="mt-2 min-h-5 text-sm font-bold">
          {error && <>⚠ {error}</>}
        </p>
      </form>

      <section aria-labelledby="available-title" className="mb-10">
        <h2 id="available-title" className="mb-4 font-display text-xl uppercase">
          Available ({available.length})
        </h2>
        {available.length === 0 ? (
          <p className="border-2 border-dashed border-ink p-4 text-muted">
            No coupons unlocked yet. Add a few more pairs to your bag.
          </p>
        ) : (
          <ul className="flex flex-col gap-5">
            {available.map(({ coupon, result }) => (
              <CouponCard
                key={coupon.code}
                coupon={coupon}
                result={result}
                isBest={coupon.code === bestCode}
                isApplied={coupon.code === couponCode}
                onApply={() => apply(coupon, discountOf(result))}
              />
            ))}
          </ul>
        )}
      </section>

      {unavailable.length > 0 && (
        <section aria-labelledby="unavailable-title">
          <h2 id="unavailable-title" className="mb-4 font-display text-xl uppercase">
            Unavailable ({unavailable.length})
          </h2>
          <ul className="flex flex-col gap-5">
            {unavailable.map(({ coupon, result }) => (
              <CouponCard
                key={coupon.code}
                coupon={coupon}
                result={result}
                isBest={false}
                isApplied={false}
                onApply={() => {}}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

// Reads the discount out of a result (0 for an unavailable coupon), for sorting.
function discountOf(result: ReturnType<typeof evaluateCoupon>): number {
  return result.ok ? result.discount : 0
}
