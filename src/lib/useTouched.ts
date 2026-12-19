import { useCallback, useState } from 'react'

/**
 * Tracks which fields have been "touched" (left at least once), so errors appear
 * on blur, not on every keystroke. Once a field is touched its error updates live,
 * so it disappears as soon as the value is fixed.
 */
export function useTouched() {
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const touch = useCallback(
    (field: string) => setTouched((t) => (t[field] ? t : { ...t, [field]: true })),
    [],
  )
  const touchAll = useCallback(
    (fields: string[]) =>
      setTouched((t) => ({ ...t, ...Object.fromEntries(fields.map((f) => [f, true])) })),
    [],
  )
  const reset = useCallback(() => setTouched({}), [])

  /** The error to display: only if the field was touched. */
  const shown = (field: string, error: string) => (touched[field] ? error : '')

  return { touch, touchAll, reset, shown }
}
