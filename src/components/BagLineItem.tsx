import { useEffect, useRef } from 'react'
import type { Variant } from '../data/products'
import { formatINR } from '../lib/format'
import { MAX_QTY_PER_LINE, MIN_QTY_PER_LINE, type BagLine } from '../store/bagStore'
import { QuantityStepper } from './QuantityStepper'
import { VariantPicker } from './VariantPicker'

type Props = {
  line: BagLine // item + product + line totals, all from computeTotals()
  isPickerOpen: boolean
  shouldFocus: boolean // true right after this line's variant was changed
  onOpenPicker: () => void
  onClosePicker: () => void
  onChangeVariant: (variant: Variant) => void
  onQtyChange: (qty: number) => void
  onRemove: () => void
}

export function BagLineItem(props: Props) {
  const { line, isPickerOpen, shouldFocus } = props
  const { item, product, lineTotal, lineMRP } = line
  const changeRef = useRef<HTMLButtonElement>(null)

  // Changing the variant changes the line's id, so React mounts it as a new element and
  // the old button (which had focus) is gone. The page tells the new line to take focus.
  useEffect(() => {
    if (shouldFocus) changeRef.current?.focus()
  }, [shouldFocus])

  return (
    // No transform / z-index on this <li>, so the picker can sit above other lines.
    <li className="grid grid-cols-[88px_1fr] gap-3 border-2 border-ink bg-paper p-3 shadow-hard sm:grid-cols-[120px_1fr] sm:gap-4">
      <img
        src={product.image}
        alt=""
        width={120}
        height={120}
        className="aspect-square w-full border-2 border-ink object-cover"
      />

      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-widest text-muted">{product.brand}</p>
            <h2 className="font-display text-sm leading-tight sm:text-base">{product.name}</h2>
          </div>
          {/* Line totals come from computeTotals(); nothing is multiplied here. */}
          <p className="flex items-baseline gap-2 tabular-nums">
            <span className="font-bold">{formatINR(lineTotal)}</span>
            {lineMRP > lineTotal && (
              <s className="text-sm text-muted">
                <span className="sr-only">MRP </span>
                {formatINR(lineMRP)}
              </s>
            )}
          </p>
        </div>

        <div className="relative flex flex-wrap items-center gap-x-2 text-sm">
          <span>
            {item.variant.size} · {item.variant.colour}
          </span>
          <button
            ref={changeRef}
            type="button"
            onClick={props.onOpenPicker}
            aria-expanded={isPickerOpen}
            aria-haspopup="dialog"
            aria-label={`Change size or colour of ${product.name}`}
            className="min-h-11 px-1 font-bold underline decoration-2 underline-offset-4 hover:decoration-tomato"
          >
            Change
          </button>
          {isPickerOpen && (
            <VariantPicker
              product={product}
              initial={item.variant}
              confirmLabel="Update"
              placement="below"
              onConfirm={props.onChangeVariant}
              onClose={() => {
                props.onClosePicker()
                changeRef.current?.focus()
              }}
            />
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <QuantityStepper
            value={item.qty}
            min={MIN_QTY_PER_LINE}
            max={MAX_QTY_PER_LINE}
            onChange={props.onQtyChange}
            itemName={product.name}
          />
          <button
            type="button"
            onClick={props.onRemove}
            aria-label={`Remove ${product.name} from bag`}
            className="min-h-11 px-2 text-sm font-bold uppercase tracking-wider underline decoration-2 underline-offset-4 hover:decoration-tomato"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  )
}
