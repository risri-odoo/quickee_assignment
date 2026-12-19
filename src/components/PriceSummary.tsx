import { Link } from 'react-router'
import { formatINR } from '../lib/format'
import type { BagTotals } from '../store/bagStore'
import { PriceBreakdown } from './PriceBreakdown'
import { TicketIcon } from './icons'

type Props = {
  totals: BagTotals
  couponCode: string | null
  onRemoveCoupon: () => void
}

/**
 * The receipt. Every number here comes straight from computeTotals(); this
 * component only lays them out. On mobile its checkout button is hidden because
 * the Bag page shows a sticky bar with the same button instead.
 */
export function PriceSummary({ totals, couponCode, onRemoveCoupon }: Props) {
  const hasCoupon = couponCode !== null && totals.couponDiscount > 0

  return (
    <section
      id="price-details"
      aria-labelledby="price-details-title"
      className="receipt flex scroll-mt-28 flex-col gap-4 p-4 pb-6"
    >
      {/* Coupon row */}
      <div className="flex min-h-11 items-center justify-between gap-3 border-2 border-dashed border-ink px-3 py-1.5">
        {hasCoupon ? (
          <>
            <p className="text-sm">
              <span className="font-mono font-bold">{couponCode}</span> applied
            </p>
            <button
              type="button"
              onClick={onRemoveCoupon}
              aria-label={`Remove coupon ${couponCode}`}
              className="link text-sm uppercase"
            >
              Remove
            </button>
          </>
        ) : (
          <Link
            to="/coupons"
            className="flex min-h-11 w-full items-center justify-between text-sm font-bold uppercase tracking-wider"
          >
            <span className="flex items-center gap-2">
              <TicketIcon size={20} /> Apply coupon
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>

      <h2 id="price-details-title" className="t-section">
        Price details{' '}
        <span className="font-body text-sm font-bold normal-case text-muted">
          ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})
        </span>
      </h2>

      <PriceBreakdown totals={totals} couponCode={couponCode} />

      {totals.savings > 0 && (
        <p className="-rotate-1 border-2 border-ink bg-tomato px-3 py-2 text-center font-bold shadow-hard-sm">
          You're saving {formatINR(totals.savings)} on this order
        </p>
      )}

      <Link to="/checkout" className="btn hidden w-full bg-tomato lg:flex">
        Proceed to checkout
      </Link>
    </section>
  )
}
