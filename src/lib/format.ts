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
