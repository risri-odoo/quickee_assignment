import { useEffect, useRef, useState } from 'react'
import { discountPercent, type Product, type Variant } from '../data/products'
import { formatINR } from '../lib/format'
import { VariantPicker } from './VariantPicker'
import { ProductImage } from './ProductImage'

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

  // Brief "Added ✓" on the button after adding (the toast says the details).
  const [justAdded, setJustAdded] = useState(false)
  useEffect(() => {
    if (!justAdded) return
    const timer = setTimeout(() => setJustAdded(false), 1600)
    return () => clearTimeout(timer) // don't update state after the card unmounts
  }, [justAdded])

  // When the picker closes, put focus back on the button that opened it,
  // so keyboard users don't get dropped at the top of the page.
  const closeAndRefocus = () => {
    onClosePicker()
    triggerRef.current?.focus()
  }

  return (
    // `relative` anchors the desktop popover. No transform or z-index here on purpose:
    // either would create a stacking context and trap the popover under the backdrop.
    <article className="group relative flex flex-col border-2 border-ink bg-paper shadow-hard transition-shadow hover:shadow-hard-lg">
      <div className="relative aspect-square overflow-hidden border-b-2 border-ink bg-cream">
        <ProductImage
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          lazy
          showLabel
          className="h-full w-full"
          imgClassName="transition-transform duration-300 group-hover:scale-105"
        />
        {off > 0 && <span className="stamp absolute top-2 left-2">{off}% OFF</span>}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="t-label text-muted">{product.brand}</p>
        <h3 className="t-item line-clamp-2">{product.name}</h3>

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
          className={`btn mt-2 w-full px-2 text-xs whitespace-nowrap sm:text-sm ${justAdded ? 'bg-ink text-cream' : 'bg-tomato'}`}
        >
          {justAdded ? <span className="animate-stamp">Added ✓</span> : 'Add to bag'}
        </button>
      </div>

      {isPickerOpen && (
        <VariantPicker
          product={product}
          onClose={closeAndRefocus}
          onConfirm={(variant) => {
            onAdd(product, variant)
            setJustAdded(true)
            triggerRef.current?.focus()
          }}
        />
      )}
    </article>
  )
}
