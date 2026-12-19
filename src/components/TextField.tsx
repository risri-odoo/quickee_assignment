import { useId, type InputHTMLAttributes, type ReactNode } from 'react'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & {
  label: string
  value: string
  onChange: (value: string) => void
  error?: string // pass it only once the field has been touched (blurred)
  adornment?: ReactNode // something shown inside the right edge, e.g. a card logo
}

/**
 * A labelled input with an inline error. The error is linked with aria-describedby,
 * so screen readers read it with the field, and aria-invalid marks the field.
 */
export function TextField({ label, value, onChange, error, adornment, className, ...rest }: Props) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className={`flex flex-col gap-1 ${className ?? ''}`}>
      <label htmlFor={id} className="text-xs font-bold tracking-wider uppercase">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`min-h-11 w-full border-2 border-ink bg-paper px-3 font-medium shadow-hard-sm placeholder:text-muted disabled:opacity-60 aria-invalid:border-tomato ${adornment ? 'pr-16' : ''}`}
          {...rest}
        />
        {adornment && (
          <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
            {adornment}
          </span>
        )}
      </div>
      {error && (
        <p id={errorId} className="text-sm font-bold">
          ⚠ {error}
        </p>
      )}
    </div>
  )
}
