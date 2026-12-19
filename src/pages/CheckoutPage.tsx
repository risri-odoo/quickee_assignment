import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { AddressSection } from '../components/checkout/AddressSection'
import { PaymentSection } from '../components/checkout/PaymentSection'
import { PriceBreakdown } from '../components/PriceBreakdown'
import { formatINR } from '../lib/format'
import { buildOrder } from '../lib/order'
import {
  EMPTY_PAYMENT_DETAILS,
  isCodAvailable,
  mockPay,
  paymentLabel,
  paymentProblem,
  type PaymentDetails,
  type PaymentMethod,
} from '../lib/payment'
import { useBagStore, useBagTotals, type BagTotals } from '../store/bagStore'
import { useCheckoutStore, useSelectedAddress } from '../store/checkoutStore'
import { useOrderStore } from '../store/orderStore'

type Status = 'idle' | 'processing'

export function CheckoutPage() {
  const navigate = useNavigate()
  const totals = useBagTotals() // every amount on this page comes from here
  const couponCode = useBagStore((s) => s.couponCode)
  const address = useSelectedAddress()
  const lastMethod = useCheckoutStore((s) => s.lastMethod)

  // Read the time once per visit (used for card expiry). See CouponsPage for why.
  const [now] = useState(() => new Date())
  const [chosenMethod, setChosenMethod] = useState<PaymentMethod>(lastMethod ?? 'upi')
  // Payment details live here, in React state only: never stored, gone when the page closes.
  const [details, setDetails] = useState<PaymentDetails>(EMPTY_PAYMENT_DETAILS)
  const [status, setStatus] = useState<Status>('idle')
  const [failure, setFailure] = useState<string | null>(null)

  // A ref, not state, guards against double taps: a ref changes immediately, while a
  // state update only shows up on the next render, so two fast clicks could both get through.
  const payingRef = useRef(false)
  const failureRef = useRef<HTMLDivElement>(null)

  // When a payment fails, move focus to the message so it's seen and read out.
  useEffect(() => {
    if (failure) failureRef.current?.focus()
  }, [failure])

  const codAvailable = isCodAvailable(totals.payable)
  // If cash on delivery was remembered but this order is too big for it, use UPI instead.
  // Worked out on render (not stored), so it can never be out of date.
  const method: PaymentMethod = chosenMethod === 'cod' && !codAvailable ? 'upi' : chosenMethod
  const problem = paymentProblem(method, details, totals.payable, now)
  const processing = status === 'processing'

  // Nothing to pay for: go back to the bag. (Not while processing: the bag is cleared
  // right after a successful payment, as we leave for /success.)
  if (totals.lines.length === 0 && !processing) return <Navigate to="/bag" replace />

  const handlePay = async () => {
    if (payingRef.current || problem) return
    payingRef.current = true
    setStatus('processing')
    setFailure(null)

    try {
      await mockPay(method, details)
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Payment failed. Please try again.')
      setStatus('idle')
      payingRef.current = false
      return
    }

    // Snapshot first, while the bag still has everything in it.
    const order = buildOrder({
      totals,
      couponCode,
      method,
      paymentLabel: paymentLabel(method, details),
      address,
      now: new Date(),
    })
    useOrderStore.getState().setLastOrder(order)
    useCheckoutStore.getState().setLastMethod(method) // the TYPE only, e.g. 'card'
    // Navigate before clearing, so this page never re-renders with an empty bag
    // and redirects to /bag on the way out. `replace`: Back won't return to checkout.
    navigate('/success', { replace: true })
    useBagStore.getState().clear()
  }

  const payLabel =
    method === 'cod'
      ? `Place order · ${formatINR(totals.payable)}`
      : `Pay ${formatINR(totals.payable)}`

  const payButton = (
    <PayButton
      label={payLabel}
      disabled={problem !== null}
      processing={processing}
      onPay={handlePay}
    />
  )
  const payHint = (
    // aria-live: the reason the button is disabled (or the processing message) is read out.
    <p aria-live="polite" className="min-h-5 text-center text-sm text-muted">
      {processing ? "Processing payment. Please don't close this page." : (problem ?? '')}
    </p>
  )

  return (
    // Extra bottom padding on mobile so the sticky summary bar never covers content.
    <div className="pb-40 lg:pb-0">
      <Link
        to="/bag"
        className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm font-bold tracking-wider uppercase underline decoration-2 underline-offset-4"
      >
        <span aria-hidden="true">←</span> Back to bag
      </Link>
      <h1 className="mb-6 font-display text-4xl leading-none uppercase sm:text-5xl">
        Checkout<span className="text-tomato">.</span>
      </h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
        {/* `disabled` on a fieldset disables every input and button inside it at once. */}
        <fieldset
          disabled={processing}
          aria-busy={processing}
          className="flex min-w-0 flex-col gap-6"
        >
          <legend className="sr-only">Delivery and payment</legend>
          <AddressSection />

          {failure && (
            <div
              ref={failureRef}
              role="alert"
              tabIndex={-1}
              className="flex flex-col gap-3 border-2 border-ink bg-tomato p-4 shadow-hard sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-display uppercase">Payment failed</p>
                <p className="text-sm font-bold">{failure}</p>
                <p className="text-sm">Retry, or pick another payment method below.</p>
              </div>
              <button type="button" onClick={handlePay} className="btn shrink-0 bg-paper">
                Retry
              </button>
            </div>
          )}

          <PaymentSection
            method={method}
            onMethodChange={(m) => {
              setChosenMethod(m)
              setFailure(null)
            }}
            details={details}
            onDetailsChange={setDetails}
            payable={totals.payable}
            codAvailable={codAvailable}
            now={now}
          />
        </fieldset>

        {/* Desktop: summary panel that stays in view while the form scrolls. */}
        <aside aria-label="Order summary" className="hidden lg:sticky lg:top-32 lg:block">
          <div className="flex flex-col gap-4 border-2 border-ink bg-paper p-4 shadow-hard">
            <h2 className="font-display text-lg uppercase">Order summary</h2>
            <ItemsList totals={totals} />
            <PriceBreakdown totals={totals} couponCode={couponCode} />
            {payButton}
            {payHint}
          </div>
        </aside>
      </div>

      {/* Mobile: sticky bar with the total, an expandable breakdown, and the Pay button. */}
      <div className="fixed inset-x-0 bottom-10 z-30 border-t-2 border-ink bg-paper px-4 pt-2 pb-3 lg:hidden">
        <details className="group mb-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
            <span className="text-sm font-bold">
              {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'} ·{' '}
              <span className="tabular-nums">{formatINR(totals.payable)}</span>
            </span>
            <span className="text-xs font-bold tracking-wider uppercase underline">
              <span className="group-open:hidden">View summary</span>
              <span className="hidden group-open:inline">Hide summary</span>
            </span>
          </summary>
          <div className="max-h-[45vh] overflow-y-auto pt-2 pb-3">
            <PriceBreakdown totals={totals} couponCode={couponCode} />
          </div>
        </details>
        {payButton}
        {payHint}
      </div>
    </div>
  )
}

function PayButton(props: {
  label: string
  disabled: boolean
  processing: boolean
  onPay: () => void
}) {
  return (
    <button
      type="button"
      onClick={props.onPay}
      // Locked while processing, so extra taps do nothing (handlePay also checks a ref).
      disabled={props.disabled || props.processing}
      className="btn w-full bg-tomato text-base"
    >
      {props.processing ? (
        <>
          <span
            aria-hidden="true"
            className="size-5 animate-spin rounded-full border-3 border-ink border-t-transparent"
          />
          Processing…
        </>
      ) : (
        props.label
      )}
    </button>
  )
}

function ItemsList({ totals }: { totals: BagTotals }) {
  return (
    <ul className="flex max-h-56 flex-col gap-3 overflow-y-auto">
      {totals.lines.map(({ item, product, lineTotal }) => (
        <li key={item.lineId} className="flex items-center gap-3 text-sm">
          <img
            src={product.image}
            alt=""
            width={48}
            height={48}
            className="size-12 shrink-0 border-2 border-ink object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold">{product.name}</p>
            <p className="text-muted">
              {item.variant.size} · {item.variant.colour} · Qty {item.qty}
            </p>
          </div>
          <p className="font-bold tabular-nums">{formatINR(lineTotal)}</p>
        </li>
      ))}
    </ul>
  )
}
