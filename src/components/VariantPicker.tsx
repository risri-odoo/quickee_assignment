import { useEffect, useId, useRef, useState } from 'react'
import type { Product, Variant } from '../data/products'

type Props = {
  product: Product
  onConfirm: (variant: Variant) => void
  onClose: () => void
  initial?: Variant // pre-selects the current choice when changing a bag line
  confirmLabel?: string // button text once a size is picked; defaults to "Add UK 9 to bag"
  // Where the desktop popover sits: over the bottom of a product card, or
  // dropping down under the "Change" button on a bag line.
  placement?: 'card' | 'below'
}

// Desktop (md:) position classes for each placement. Mobile is always a bottom sheet.
const PLACEMENT_CLASSES = {
  card: 'md:absolute md:inset-x-2 md:bottom-2',
  // bottom-auto / right-auto undo the mobile sheet's bottom-10 / inset-x-0. Without them the
  // box is pinned to both top and bottom and collapses to a thin strip.
  below: 'md:absolute md:top-full md:right-auto md:bottom-auto md:left-0 md:mt-2 md:w-80',
}

/**
 * One component, two layouts, switched by CSS only:
 *  - under 768px: a bottom sheet fixed to the screen, with a dimmed backdrop
 *  - 768px and up: a popover over the bottom of its product card
 * Using CSS instead of JS (no window-width checks) means no layout flash
 * and nothing to keep in sync when the screen is resized.
 */
export function VariantPicker({
  product,
  onConfirm,
  onClose,
  initial,
  confirmLabel,
  placement = 'card',
}: Props) {
  const [size, setSize] = useState<string | null>(initial?.size ?? null)
  const [colour, setColour] = useState(initial?.colour ?? product.variants.colours[0])
  const titleId = useId()
  const formRef = useRef<HTMLFormElement>(null)

  // Move focus into the picker when it opens, so keyboard and screen-reader users land in it:
  // on the selected size if there is one, otherwise on the first size.
  useEffect(() => {
    const checked = formRef.current?.querySelector<HTMLInputElement>('input[name="size"]:checked')
    const first = formRef.current?.querySelector<HTMLInputElement>('input[name="size"]')
    ;(checked ?? first)?.focus()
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
        className={`animate-sheet fixed inset-x-0 bottom-10 z-50 border-t-2 border-ink bg-paper p-4 shadow-[0_-4px_0_0_var(--color-ink)] md:border-2 md:p-3 md:shadow-hard-lg ${PLACEMENT_CLASSES[placement]}`}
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
          ref={formRef}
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
              {product.variants.sizes.map((s) => (
                <label key={s} className="cursor-pointer">
                  <input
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
            {size ? (confirmLabel ?? `Add ${size} to bag`) : 'Pick a size'}
          </button>
        </form>
      </div>
    </>
  )
}
