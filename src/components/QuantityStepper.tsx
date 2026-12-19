type Props = {
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  itemName: string // used in the button labels, e.g. "Decrease quantity of Paceline 77"
}

// − 2 + control. Buttons disable at the limits instead of silently doing nothing.
export function QuantityStepper({ value, min, max, onChange, itemName }: Props) {
  return (
    <div role="group" aria-label={`Quantity of ${itemName}`} className="flex items-stretch">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Decrease quantity of ${itemName}`}
        className="press grid size-11 place-items-center border-2 border-ink bg-cream text-xl font-bold disabled:cursor-not-allowed disabled:opacity-40"
      >
        −
      </button>
      {/* <output> with aria-live reads the new number out after each press. */}
      <output
        aria-live="polite"
        className="grid min-w-11 place-items-center border-y-2 border-ink bg-paper px-2 font-bold tabular-nums"
      >
        {value}
      </output>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`Increase quantity of ${itemName}`}
        className="press grid size-11 place-items-center border-2 border-ink bg-cream text-xl font-bold disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  )
}
