import { CARD_BRAND_NAMES, type CardBrand } from '../../lib/validation'

// Simple hand-drawn marks, not the official logos: enough to confirm the brand was detected.
export function CardBrandBadge({ brand }: { brand: CardBrand | null }) {
  if (!brand) return null

  return (
    <span
      role="img"
      aria-label={`${CARD_BRAND_NAMES[brand]} card`}
      className="grid h-7 min-w-12 place-items-center border-2 border-ink bg-paper px-1"
    >
      {brand === 'visa' && (
        <span className="text-sm font-black tracking-tight text-[#1a1f71] italic">VISA</span>
      )}
      {brand === 'mastercard' && (
        <svg width="30" height="18" viewBox="0 0 30 18" aria-hidden="true">
          <circle cx="11" cy="9" r="8" fill="#eb001b" />
          <circle cx="19" cy="9" r="8" fill="#f79e1b" fillOpacity="0.9" />
        </svg>
      )}
      {brand === 'rupay' && (
        <span className="text-xs font-black italic">
          Ru<span className="text-[#e46d1f]">Pay</span>
        </span>
      )}
    </span>
  )
}
