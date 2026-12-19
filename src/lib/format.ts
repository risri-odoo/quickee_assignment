// Formatting helpers. Pure functions: same input -> same output, easy to test.

// Create the formatter once and reuse it (building an Intl.NumberFormat is relatively slow).
// 'en-IN' gives Indian digit grouping: 1,299 / 12,499 / 1,24,999 (lakh style).
const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0, // prices are whole rupees, so no ".00"
  maximumFractionDigits: 0,
})

/** formatINR(1299) -> "₹1,299" */
export function formatINR(amount: number): string {
  return inrFormatter.format(amount)
}

const shortDateFormatter = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })

const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

/** formatDateTime(date) -> "20 Dec 2026, 6:42 pm" (Indian style: day before month, 12-hour clock) */
export function formatDateTime(date: Date): string {
  return dateTimeFormatter.format(date)
}

const weekdayDateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

/** formatWeekdayDate(date) -> "Thu, 24 Dec" */
export function formatWeekdayDate(date: Date): string {
  return weekdayDateFormatter.format(date)
}

/** formatShortDate('2026-12-12') -> "12 Dec" */
export function formatShortDate(isoDate: string): string {
  // `T00:00:00` without "Z" parses as local midnight. A bare '2026-12-12' would parse
  // as UTC midnight, which is the previous day in timezones west of UTC.
  return shortDateFormatter.format(new Date(`${isoDate}T00:00:00`))
}
