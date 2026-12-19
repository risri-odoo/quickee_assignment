import { useEffect, useRef, useState, type RefObject } from 'react'
import { Link } from 'react-router'
import { BagLineItem } from '../components/BagLineItem'
import { FreeDeliveryBar } from '../components/FreeDeliveryBar'
import { PriceSummary } from '../components/PriceSummary'
import type { Variant } from '../data/products'
import { formatINR } from '../lib/format'
import { makeLineId, useBagStore, useBagTotals, type BagItem } from '../store/bagStore'
import { COUPON_REMOVED_TOAST, dismissToastByKey, showToast } from '../store/toastStore'
import { usePageTitle } from '../lib/usePageTitle'

const UNDO_WINDOW_MS = 5000

export function BagPage() {
  const totals = useBagTotals() // every number on this page comes from here
  usePageTitle(
    totals.itemCount === 0
      ? 'Your bag is empty'
      : `Your bag (${totals.itemCount} ${totals.itemCount === 1 ? 'pair' : 'pairs'})`,
  )
  const couponCode = useBagStore((s) => s.couponCode)
  const items = useBagStore((s) => s.items)
  // Actions never change, so reading them once with getState() is safe and
  // doesn't subscribe this component to anything.
  const { remove, restore, updateQty, changeVariant, applyCoupon, removeCoupon } =
    useBagStore.getState()

  // Which line's picker is open, and which line should take focus after a variant change.
  const [pickerFor, setPickerFor] = useState<string | null>(null)
  const [focusLineId, setFocusLineId] = useState<string | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  // Bumped after a remove. The effect below then focuses the page heading AFTER React
  // has rendered, because removing the last item swaps in the empty-bag heading.
  const [focusHeadingTick, setFocusHeadingTick] = useState(0)

  useEffect(() => {
    if (focusHeadingTick > 0) headingRef.current?.focus()
  }, [focusHeadingTick])

  const handleRemove = (item: BagItem, name: string) => {
    const index = items.findIndex((i) => i.lineId === item.lineId)
    // Remember the coupon too: removing this line may drop it (see useCouponGuard),
    // and Undo should put the bag back exactly as it was.
    const couponBefore = couponCode
    remove(item.lineId)
    // The removed line's button is gone, so move focus somewhere sensible.
    setFocusHeadingTick((n) => n + 1)
    showToast(`Removed ${name} (${item.variant.size})`, {
      durationMs: UNDO_WINDOW_MS,
      action: {
        label: 'Undo',
        onClick: () => {
          restore(item, index)
          // Only re-apply if nothing else was applied meanwhile. The guard re-checks it anyway.
          if (couponBefore && useBagStore.getState().couponCode === null) {
            applyCoupon(couponBefore)
            // The coupon is back, so the "coupon removed" message is no longer true.
            dismissToastByKey(COUPON_REMOVED_TOAST)
          }
        },
      },
    })
  }

  const handleChangeVariant = (item: BagItem, variant: Variant) => {
    changeVariant(item.lineId, variant)
    setPickerFor(null)
    setFocusLineId(makeLineId(item.productId, variant))
  }

  if (totals.lines.length === 0) return <EmptyBag headingRef={headingRef} />

  return (
    // Extra bottom padding on mobile so the sticky checkout bar never covers content.
    <div className="pb-24 lg:pb-0">
      <h1
        ref={headingRef}
        tabIndex={-1} // focusable from code (after a remove), not reachable with Tab
        className="mb-6 t-page"
      >
        Your bag<span className="text-tomato">.</span>{' '}
        <span className="stamp stamp-paper ml-1 align-middle font-body">
          {totals.itemCount} {totals.itemCount === 1 ? 'pair' : 'pairs'}
        </span>
      </h1>

      {/* One column on mobile; lines + a side panel from 1024px. */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="flex flex-col gap-4">
          <FreeDeliveryBar
            subtotal={totals.subtotal}
            amountForFreeDelivery={totals.amountForFreeDelivery}
          />
          <ul className="flex flex-col gap-4" aria-label="Items in your bag">
            {totals.lines.map((line) => (
              <BagLineItem
                key={line.item.lineId}
                line={line}
                isPickerOpen={pickerFor === line.item.lineId}
                shouldFocus={focusLineId === line.item.lineId}
                onOpenPicker={() => setPickerFor(line.item.lineId)}
                onClosePicker={() => setPickerFor(null)}
                onChangeVariant={(variant) => handleChangeVariant(line.item, variant)}
                onQtyChange={(qty) => updateQty(line.item.lineId, qty)}
                onRemove={() => handleRemove(line.item, line.product.name)}
              />
            ))}
          </ul>
        </div>

        {/* Side panel on desktop: sticks below the header while the lines scroll. */}
        <div className="lg:sticky lg:top-32">
          <PriceSummary totals={totals} couponCode={couponCode} onRemoveCoupon={removeCoupon} />
        </div>
      </div>

      {/* Sticky bar on mobile only: the total and the main action are always in reach. */}
      <div className="fixed inset-x-0 bottom-10 z-30 flex items-center justify-between gap-3 border-t-2 border-ink bg-paper px-4 py-2.5 lg:hidden">
        <div className="tabular-nums">
          <p className="text-lg leading-tight font-bold">{formatINR(totals.payable)}</p>
          <a href="#price-details" className="link text-xs uppercase">
            View price details
          </a>
        </div>
        <Link to="/checkout" className="btn bg-tomato">
          Checkout
        </Link>
      </div>
    </div>
  )
}

function EmptyBag({ headingRef }: { headingRef: RefObject<HTMLHeadingElement | null> }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-5 py-10 text-center">
      {/* A hand-made "empty shoebox" sticker. */}
      <div
        aria-hidden="true"
        className="relative mb-2 grid h-28 w-44 -rotate-3 place-items-center border-2 border-ink bg-paper shadow-hard-lg"
      >
        <div className="absolute -top-3 left-3 right-3 h-5 rotate-2 border-2 border-ink bg-tomato" />
        <span className="font-display text-xl">0 PAIRS</span>
      </div>
      <h1 ref={headingRef} tabIndex={-1} className="t-page">
        Nothing in here but echoes
      </h1>
      <p className="text-muted">
        Your bag is emptier than a shoebox on launch day. The rack is full of pairs looking for new
        feet.
      </p>
      <Link to="/" className="btn bg-tomato">
        Start shopping
      </Link>
    </div>
  )
}
