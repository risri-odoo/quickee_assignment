import type { Coupon, CouponResult } from '../data/coupons'
import { formatINR, formatShortDate } from '../lib/format'
import { showToast } from '../store/toastStore'
import { LockIcon } from './icons'

type Props = {
  coupon: Coupon
  result: CouponResult // from evaluateCoupon(), worked out by the page
  isBest: boolean
  isApplied: boolean
  onApply: () => void
}

// A coupon drawn as a ticket: a value stub on the left, details on the right.
export function CouponCard({ coupon, result, isBest, isApplied, onApply }: Props) {
  const available = result.ok

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code)
      showToast(`Copied ${coupon.code}`)
    } catch {
      // Clipboard can be blocked (permissions, non-HTTPS). Tell the user instead of failing silently.
      showToast(`Couldn't copy. The code is ${coupon.code}`)
    }
  }

  return (
    <li
      className={`relative flex border-2 border-ink shadow-hard ${available ? 'bg-paper' : 'bg-cream'}`}
    >
      {isBest && <span className="stamp stamp-ink absolute -top-3 right-3">★ Best offer</span>}

      {/* Value stub. The dashed right border is the ticket's tear line. */}
      <div
        className={`flex w-20 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-ink px-2 text-center sm:w-28 ${available ? 'bg-tomato' : 'bg-cream'}`}
      >
        <span className="font-display text-xl leading-none sm:text-2xl">
          {coupon.type === 'flat' ? formatINR(coupon.value) : `${coupon.value}%`}
        </span>
        <span className="mt-1 text-xs font-bold tracking-widest">OFF</span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="border-2 border-ink bg-paper px-2 py-0.5 font-mono text-sm font-bold tracking-wider">
            {coupon.code}
          </span>
          <button
            type="button"
            onClick={copyCode}
            aria-label={`Copy code ${coupon.code}`}
            className="link text-xs uppercase"
          >
            Copy
          </button>
        </div>

        <div>
          <h3 className="t-item">{coupon.title}</h3>
          <p className="text-sm text-muted">{coupon.description}</p>
        </div>

        {result.ok ? (
          <p className="text-sm font-bold">You save {formatINR(result.discount)}</p>
        ) : (
          <p className="flex items-center gap-1.5 text-sm font-bold">
            <LockIcon size={16} /> {result.reason}
          </p>
        )}

        {/* Native <details>: expand/collapse with keyboard and screen-reader support built in. */}
        <details className="group text-sm">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 font-bold [&::-webkit-details-marker]:hidden">
            <span
              aria-hidden="true"
              className="inline-block transition-transform group-open:rotate-90"
            >
              ▸
            </span>
            Terms & conditions
          </summary>
          <ul className="mt-1 list-disc space-y-1 pl-6 text-muted">
            {coupon.terms.map((t) => (
              <li key={t}>{t}</li>
            ))}
            <li>Valid till {formatShortDate(coupon.expiry)}.</li>
          </ul>
        </details>

        {/* Applied is a status, not an action, so it's a stamp rather than a disabled button. */}
        {available &&
          (isApplied ? (
            <p className="stamp stamp-ink mt-1 self-start px-3 py-1.5 text-sm">✓ Applied</p>
          ) : (
            <button type="button" onClick={onApply} className="btn self-start bg-tomato">
              Apply
            </button>
          ))}
      </div>
    </li>
  )
}
