import { useEffect, useId, useRef, useState } from 'react'
import type { Product, Variant } from '../data/products'

type Props = {
  product: Product
  onConfirm: (variant: Variant) => void
  onClose: () => void
}

/**
 * One component, two layouts, switched by CSS only:
 *  - under 768px: a bottom sheet fixed to the screen, with a dimmed backdrop
 *  - 768px and up: a popover over the bottom of its product card
 * Using CSS instead of JS (no window-width checks) means no layout flash
 * and nothing to keep in sync when the screen is resized.
 */
export function VariantPicker({ product, onConfirm, onClose }: Props) {
  const [size, setSize] = useState<string | null>(null)
  const [colour, setColour] = useState(product.variants.colours[0])
  const titleId = useId()
  const firstSizeRef = useRef<HTMLInputElement>(null)

  // Move focus into the picker when it opens, so keyboard and screen-reader users land in it.
  useEffect(() => {
    firstSizeRef.current?.focus()
  }, [])

  // Escape closes it, wherever focus is.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <>
      {/* Backdrop: dims the page on mobile, invisible on desktop. Clicking it closes. */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-ink/50 md:bg-transparent"
      />

      <div
        role="dialog"
        aria-labelledby={titleId}
        className="animate-sheet fixed inset-x-0 bottom-10 z-50 border-t-2 border-ink bg-paper p-4 shadow-[0_-4px_0_0_var(--color-ink)] md:absolute md:inset-x-2 md:bottom-2 md:border-2 md:p-3 md:shadow-hard-lg"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted">{product.brand}</p>
            <h2 id={titleId} className="font-display text-base leading-tight">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size picker"
            className="grid size-11 shrink-0 place-items-center border-2 border-ink bg-cream text-lg font-bold"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (size) onConfirm({ size, colour })
          }}
        >
          {/* Native radio inputs give us labels, arrow-key navigation and screen-reader
              support for free. They are visually hidden and the <span> next to them
              is styled with Tailwind's peer-checked / peer-focus-visible variants. */}
          <fieldset className="mb-3">
            <legend className="mb-1.5 text-xs font-bold uppercase tracking-wider">Size</legend>
            <div className="grid grid-cols-3 gap-1.5">
              {product.variants.sizes.map((s, index) => (
                <label key={s} className="cursor-pointer">
                  <input
                    ref={index === 0 ? firstSizeRef : undefined}
                    type="radio"
                    name="size"
                    value={s}
                    checked={size === s}
                    onChange={() => setSize(s)}
                    className="peer sr-only"
                  />
                  <span className="grid min-h-11 place-items-center border-2 border-ink bg-cream text-sm font-bold peer-checked:bg-ink peer-checked:text-cream peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                    {s}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mb-3">
            <legend className="mb-1.5 text-xs font-bold uppercase tracking-wider">Colour</legend>
            <div className="flex flex-wrap gap-1.5">
              {product.variants.colours.map((c) => (
                <label key={c} className="cursor-pointer">
                  <input
                    type="radio"
                    name="colour"
                    value={c}
                    checked={colour === c}
                    onChange={() => setColour(c)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-11 items-center border-2 border-ink bg-cream px-3 text-sm font-medium peer-checked:bg-ink peer-checked:text-cream peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                    {c}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Disabled until a size is chosen. The hint says why, instead of a silent grey button. */}
          <button type="submit" disabled={!size} className="btn w-full bg-tomato">
            {size ? `Add ${size} to bag` : 'Pick a size'}
          </button>
        </form>
      </div>
    </>
  )
}
