import { formatINR } from '../lib/format'
import { FREE_DELIVERY_THRESHOLD } from '../store/bagStore'

type Props = {
  subtotal: number
  amountForFreeDelivery: number // from computeTotals()
}

export function FreeDeliveryBar({ subtotal, amountForFreeDelivery }: Props) {
  if (amountForFreeDelivery === 0) {
    return (
      <p className="border-2 border-ink bg-paper px-4 py-3 text-sm font-bold">
        ✓ You've unlocked FREE delivery
      </p>
    )
  }

  // Bar width only, not money: how far the subtotal is towards the threshold.
  const percent = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100))

  return (
    <div className="border-2 border-ink bg-paper px-4 py-3">
      <p className="mb-2 text-sm">
        Add <strong>{formatINR(amountForFreeDelivery)}</strong> more for{' '}
        <strong>FREE delivery</strong>
      </p>
      <div
        role="progressbar"
        aria-label="Progress towards free delivery"
        aria-valuemin={0}
        aria-valuemax={FREE_DELIVERY_THRESHOLD}
        aria-valuenow={subtotal}
        aria-valuetext={`${formatINR(subtotal)} of ${formatINR(FREE_DELIVERY_THRESHOLD)}`}
        className="h-3 border-2 border-ink bg-cream"
      >
        <div className="h-full bg-tomato transition-[width]" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
