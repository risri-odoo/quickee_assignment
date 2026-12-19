import type { ReactNode } from 'react'

type Props = {
  name: string // radio group name
  value: string
  checked: boolean
  onChange: () => void
  disabled?: boolean
  describedBy?: string
  children: ReactNode
  className?: string
}

/**
 * A native radio button styled as a chunky chip. The real <input> is visually hidden
 * but still there, so keyboard (arrow keys), labels and screen readers all work.
 * `has-checked:` / `has-focus-visible:` style the label from the input's state.
 */
export function ChoiceChip(props: Props) {
  return (
    <label
      className={`press flex min-h-11 cursor-pointer items-center gap-2 border-2 border-ink bg-cream px-3 py-2 text-sm font-bold has-checked:bg-ink has-checked:text-cream has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink has-disabled:cursor-not-allowed has-disabled:opacity-50 ${props.className ?? ''}`}
    >
      <input
        type="radio"
        name={props.name}
        value={props.value}
        checked={props.checked}
        onChange={props.onChange}
        disabled={props.disabled}
        aria-describedby={props.describedBy}
        className="sr-only"
      />
      {props.children}
    </label>
  )
}
