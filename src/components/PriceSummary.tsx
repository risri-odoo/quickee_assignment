import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { formatINR } from '../lib/format'
import { DELIVERY_FEE, type BagTotals } from '../store/bagStore'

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
      className="flex scroll-mt-28 flex-col gap-4 border-2 border-ink bg-paper p-4 shadow-hard"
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
              className="min-h-11 px-1 text-sm font-bold uppercase underline decoration-2 underline-offset-4"
            >
              Remove
            </button>
          </>
        ) : (
          <Link
            to="/coupons"
            className="flex min-h-11 w-full items-center justify-between text-sm font-bold uppercase tracking-wider"
          >
            <span>🏷 Apply coupon</span>
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>

      <h2 id="price-details-title" className="font-display text-lg uppercase">
        Price details{' '}
        <span className="font-body text-sm font-bold normal-case text-muted">
          ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})
        </span>
      </h2>

      {/* A <dl> is the right element for label/value pairs. tabular-nums makes
          every digit the same width, so the rupee columns line up like a receipt. */}
      <dl className="flex flex-col gap-2 text-sm tabular-nums">
        <Row label="Total MRP">{formatINR(totals.totalMRP)}</Row>
        <Row label="Discount on MRP">−{formatINR(totals.discount)}</Row>
        <Row label="Coupon discount">
          {hasCoupon ? `−${formatINR(totals.couponDiscount)}` : '—'}
        </Row>
        <Row label="Delivery fee">
          {totals.delivery === 0 ? (
            <>
              <s className="mr-1.5 text-muted">
                <span className="sr-only">was </span>
                {formatINR(DELIVERY_FEE)}
              </s>
              <strong>FREE</strong>
            </>
          ) : (
            formatINR(totals.delivery)
          )}
        </Row>
        <Row label="Amount payable" strong>
          {formatINR(totals.payable)}
        </Row>
      </dl>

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

// One receipt line: label, dotted leader, right-aligned amount.
function Row({ label, strong, children }: { label: string; strong?: boolean; children: ReactNode }) {
  return (
    // The total row gets the dashed "tear line" above it. (A separate divider element
    // isn't allowed inside a <dl>, so it's a border on this row instead.)
    <div
      className={`flex items-baseline gap-2 ${strong ? 'mt-1 border-t-2 border-dashed border-ink pt-3 text-base font-bold' : ''}`}
    >
      {/* The dotted leader sits inside <dt>: a <dl> row may only contain <dt> and <dd>. */}
      <dt className="flex flex-1 items-baseline gap-2">
        <span className="shrink-0">{label}</span>
        <span aria-hidden="true" className="flex-1 border-b-2 border-dotted border-ink/30" />
      </dt>
      <dd className="shrink-0 text-right">{children}</dd>
    </div>
  )
}
