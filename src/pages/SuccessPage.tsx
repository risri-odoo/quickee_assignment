import { useEffect, useRef, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { PriceBreakdown } from '../components/PriceBreakdown'
import { formatPhone } from '../data/addresses'
import { formatDateTime, formatINR, formatWeekdayDate } from '../lib/format'
import { buildReceiptText, downloadTextFile } from '../lib/receipt'
import { useBagStore } from '../store/bagStore'
import { useOrderStore } from '../store/orderStore'

export function SuccessPage() {
  const navigate = useNavigate()
  // Read from the persisted snapshot, so a refresh still shows the order.
  const order = useOrderStore((s) => s.lastOrder)
  const headingRef = useRef<HTMLHeadingElement>(null)

  // A route change doesn't announce anything by itself, so move focus to the heading.
  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  // Nothing to show (direct visit, or after "Continue shopping"): go to the listing.
  if (!order) return <Navigate to="/" replace />

  const isCod = order.method === 'cod'
  const firstName = order.address.name.split(' ')[0]

  const continueShopping = () => {
    navigate('/')
    useBagStore.getState().clear() // already empty after payment; this makes sure
    useOrderStore.getState().clearLastOrder()
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8 flex flex-col items-center text-center">
        <SuccessCheck />
        <h1 ref={headingRef} tabIndex={-1} className="mt-4 t-page">
          Pairs secured<span className="text-tomato">.</span>
        </h1>
        <p className="mt-3 text-muted">
          Thanks, {firstName}! Your order is confirmed.
          {isCod ? ' Keep the cash (or UPI) ready for delivery.' : ' Payment received.'}
        </p>
      </div>

      <section
        aria-label="Order details"
        className="relative mb-6 border-2 border-ink bg-paper p-4 shadow-hard sm:p-6"
      >
        {/* Decorative rubber stamp; the "Amount paid" row below says the same in words. */}
        <span
          aria-hidden="true"
          className="stamp stamp-ink animate-stamp-late absolute -top-4 right-4 px-3 py-1 text-sm"
        >
          {isCod ? 'Pay on delivery' : 'Paid'}
        </span>
        <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
          <Detail label="Order ID">
            <span className="font-mono text-base font-bold tracking-wider">{order.id}</span>
          </Detail>
          <Detail label={isCod ? 'To pay on delivery' : 'Amount paid'}>
            <span className="text-base font-bold tabular-nums">
              {formatINR(order.totals.payable)}
            </span>
          </Detail>
          <Detail label="Payment">{order.paymentLabel}</Detail>
          <Detail label="Placed on">{formatDateTime(new Date(order.placedAt))}</Detail>
          <Detail label="Arriving by">
            <span className="stamp text-sm">
              {formatWeekdayDate(new Date(order.estimatedDelivery))}
            </span>
          </Detail>
          <Detail label="Deliver to">
            {order.address.name}, {order.address.line}, {order.address.city}, {order.address.state}{' '}
            {order.address.pincode} · {formatPhone(order.address.phone)}
          </Detail>
        </dl>
      </section>

      <section aria-labelledby="items-title" className="receipt mb-8 p-4 pb-6 sm:p-6 sm:pb-8">
        <h2 id="items-title" className="mb-4 t-section">
          {order.totals.itemCount} {order.totals.itemCount === 1 ? 'pair' : 'pairs'} on the way
        </h2>
        <ul className="mb-5 flex flex-col gap-3">
          {order.lines.map((line) => (
            <li
              key={`${line.productId}-${line.size}-${line.colour}`}
              className="flex items-center gap-3 text-sm"
            >
              <img
                src={line.image}
                alt=""
                width={48}
                height={48}
                className="size-12 shrink-0 border-2 border-ink object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold">{line.name}</p>
                <p className="text-muted">
                  {line.size} · {line.colour} · Qty {line.qty}
                </p>
              </div>
              <p className="font-bold tabular-nums">{formatINR(line.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <PriceBreakdown
          totals={order.totals}
          couponCode={order.couponCode}
          payableLabel={isCod ? 'To pay on delivery' : 'Amount paid'}
        />
      </section>

      <div className="flex flex-col gap-3 sm:flex-row print:hidden">
        <button type="button" onClick={continueShopping} className="btn flex-1 bg-tomato">
          Continue shopping
        </button>
        <button
          type="button"
          onClick={() => downloadTextFile(`kickback-${order.id}.txt`, buildReceiptText(order))}
          className="btn bg-paper"
        >
          Download receipt
        </button>
        <button type="button" onClick={() => window.print()} className="btn bg-paper">
          Print
        </button>
      </div>
    </div>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="t-label text-muted">{label}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  )
}

/** Circle, then tick, drawn with stroke-dashoffset. Shown fully drawn if motion is reduced. */
function SuccessCheck() {
  return (
    <svg
      width="96"
      height="96"
      viewBox="0 0 56 56"
      aria-hidden="true"
      className="drop-shadow-[4px_4px_0_var(--color-ink)]"
    >
      <circle
        cx="28"
        cy="28"
        r="25"
        fill="var(--color-tomato)"
        stroke="var(--color-ink)"
        strokeWidth="3"
        className="check-circle"
      />
      <path
        d="M16 29l8 8 16-17"
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="5"
        strokeLinecap="square"
        className="check-mark"
      />
    </svg>
  )
}
