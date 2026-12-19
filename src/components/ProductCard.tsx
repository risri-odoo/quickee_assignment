import { useRef } from 'react'
import { discountPercent, type Product, type Variant } from '../data/products'
import { formatINR } from '../lib/format'
import { VariantPicker } from './VariantPicker'

type Props = {
  product: Product
  isPickerOpen: boolean
  onOpenPicker: () => void
  onClosePicker: () => void
  onAdd: (product: Product, variant: Variant) => void
}

export function ProductCard({ product, isPickerOpen, onOpenPicker, onClosePicker, onAdd }: Props) {
  const off = discountPercent(product)
  const triggerRef = useRef<HTMLButtonElement>(null)

  // When the picker closes, put focus back on the button that opened it,
  // so keyboard users don't get dropped at the top of the page.
  const closeAndRefocus = () => {
    onClosePicker()
    triggerRef.current?.focus()
  }

  return (
    // `relative` anchors the desktop popover. No transform or z-index here on purpose:
    // either would create a stacking context and trap the popover under the backdrop.
    <article className="relative flex flex-col border-2 border-ink bg-paper shadow-hard transition-shadow hover:shadow-hard-lg">
      <div className="relative aspect-square overflow-hidden border-b-2 border-ink bg-cream">
        <img
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          loading="lazy"
          width={600}
          height={600}
          className="h-full w-full object-cover"
        />
        {off > 0 && (
          <span className="absolute top-2 left-2 -rotate-3 border-2 border-ink bg-tomato px-1.5 py-0.5 text-xs font-bold shadow-hard-sm">
            {off}% OFF
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="text-xs uppercase tracking-widest text-muted">{product.brand}</p>
        <h3 className="font-display text-sm leading-tight sm:text-base">{product.name}</h3>

        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
          <span className="text-lg font-bold">{formatINR(product.price)}</span>
          {off > 0 && (
            <s className="text-sm text-muted">
              {/* Screen readers don't announce strikethrough, so we say what it is. */}
              <span className="sr-only">MRP </span>
              {formatINR(product.mrp)}
            </s>
          )}
        </p>

        <button
          ref={triggerRef}
          type="button"
          onClick={onOpenPicker}
          aria-expanded={isPickerOpen}
          aria-haspopup="dialog"
          // Smaller text and padding on narrow cards so the label stays on one line at 360px.
          className="btn mt-2 w-full bg-tomato px-2 text-xs whitespace-nowrap sm:text-sm"
        >
          Add to bag
        </button>
      </div>

      {isPickerOpen && (
        <VariantPicker
          product={product}
          onClose={closeAndRefocus}
          onConfirm={(variant) => {
            onAdd(product, variant)
            triggerRef.current?.focus()
          }}
        />
      )}
    </article>
  )
}
