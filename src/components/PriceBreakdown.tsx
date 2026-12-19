import type { ReactNode } from 'react'
import { formatINR } from '../lib/format'
import { DELIVERY_FEE, type ReceiptTotals } from '../store/bagStore'

type Props = {
  totals: ReceiptTotals // from computeTotals(), or from an order snapshot
  couponCode: string | null
  payableLabel?: string // "Amount payable" by default, "Amount paid" on Success
}

/**
 * The receipt lines, shared by Bag, Checkout and Success. It only lays numbers out;
 * every amount arrives already calculated.
 */
export function PriceBreakdown({ totals, couponCode, payableLabel = 'Amount payable' }: Props) {
  const hasCoupon = couponCode !== null && totals.couponDiscount > 0

  return (
    // A <dl> is the right element for label/value pairs. tabular-nums makes every
    // digit the same width, so the rupee columns line up like a receipt.
    <dl className="flex flex-col gap-2 text-sm tabular-nums">
      <Row label="Total MRP">{formatINR(totals.totalMRP)}</Row>
      <Row label="Discount on MRP">−{formatINR(totals.discount)}</Row>
      <Row label={hasCoupon ? `Coupon (${couponCode})` : 'Coupon discount'}>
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
      <Row label={payableLabel} strong>
        {formatINR(totals.payable)}
      </Row>
    </dl>
  )
}

// One receipt line: label, dotted leader, right-aligned amount.
function Row({
  label,
  strong,
  children,
}: {
  label: string
  strong?: boolean
  children: ReactNode
}) {
  return (
    // The total row gets the dashed "tear line" above it. (A separate divider element
    // isn't allowed inside a <dl>, so it's a border on this row instead.)
    <div
      className={`flex items-baseline gap-2 ${strong ? 'mt-1 border-t-2 border-dashed border-ink pt-3 text-base font-bold' : ''}`}
    >
      {/* The dotted leader sits inside <dt>: a <dl> row may only contain <dt> and <dd>. */}
      <dt className="flex min-w-0 flex-1 items-baseline gap-2">
        <span className="shrink-0">{label}</span>
        <span aria-hidden="true" className="flex-1 border-b-2 border-dotted border-ink/30" />
      </dt>
      <dd className="shrink-0 text-right">{children}</dd>
    </div>
  )
}
