// Form validators. Each returns '' when the value is fine, or a message to show.
// Pure functions with no React, so the same rules serve the form and the Pay button.

// ---------------------------------------------------------------------------
// Address
// ---------------------------------------------------------------------------

export function validatePersonName(value: string): string {
  const v = value.trim()
  if (!v) return 'Enter a name'
  if (!/^[a-zA-Z][a-zA-Z .'-]+$/.test(v)) return 'Use letters only, at least 2'
  return ''
}

/** Indian mobile: 10 digits starting with 6, 7, 8 or 9. */
export function validatePhone(value: string): string {
  if (!value) return 'Enter a mobile number'
  if (!/^[6-9]\d{9}$/.test(value)) return 'Enter a 10-digit mobile number starting with 6–9'
  return ''
}

/** Indian pincode: 6 digits. The first digit is never 0. */
export function validatePincode(value: string): string {
  if (!value) return 'Enter a pincode'
  if (!/^[1-9]\d{5}$/.test(value)) return 'Enter a valid 6-digit pincode'
  return ''
}

export function validateRequired(value: string, what: string): string {
  return value.trim() ? '' : `Enter ${what}`
}

// ---------------------------------------------------------------------------
// UPI
// ---------------------------------------------------------------------------

const UPI_ID_PATTERN = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/

export function validateUpiId(value: string): string {
  const v = value.trim()
  if (!v) return 'Enter your UPI ID'
  if (!UPI_ID_PATTERN.test(v)) return 'Enter a valid UPI ID, like name@okaxis'
  return ''
}

// ---------------------------------------------------------------------------
// Card
// ---------------------------------------------------------------------------

export type CardBrand = 'visa' | 'mastercard' | 'rupay'

export const CARD_BRAND_NAMES: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  rupay: 'RuPay',
}

const CARD_LENGTH = 16 // Visa, Mastercard and RuPay cards here are all 16 digits

/** Brand from the first digits. `digits` holds numbers only, no spaces. */
export function detectCardBrand(digits: string): CardBrand | null {
  if (/^4/.test(digits)) return 'visa'
  const first2 = Number(digits.slice(0, 2))
  const first4 = Number(digits.slice(0, 4))
  if (first2 >= 51 && first2 <= 55) return 'mastercard'
  if (digits.length >= 4 && first4 >= 2221 && first4 <= 2720) return 'mastercard'
  if (/^(60|65|81|82|508)/.test(digits)) return 'rupay'
  return null
}

/**
 * Luhn checksum, which catches most typos in card numbers.
 * From the right, double every second digit (subtract 9 if it goes over 9),
 * add everything up, and the total must end in 0.
 */
export function passesLuhn(digits: string): boolean {
  let sum = 0
  let double = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i])
    if (double) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
    double = !double
  }
  return digits.length > 0 && sum % 10 === 0
}

export function validateCardNumber(digits: string): string {
  if (!digits) return 'Enter your card number'
  if (digits.length !== CARD_LENGTH) return 'Card number must be 16 digits'
  if (!detectCardBrand(digits)) return 'We accept Visa, Mastercard and RuPay'
  if (!passesLuhn(digits)) return "This card number doesn't look right. Check for typos"
  return ''
}

/** "4242424242424242" -> "4242 4242 4242 4242" */
export function formatCardNumber(digits: string): string {
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

/** Keeps digits only and adds the slash: "0827" -> "08/27". */
export function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

/** MM/YY, month 01–12, and not before the current month (cards work until the end of it). */
export function validateExpiry(value: string, now: Date): string {
  if (!value) return 'Enter the expiry date'
  const match = /^(\d{2})\/(\d{2})$/.exec(value)
  if (!match) return 'Use the format MM/YY'
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return 'Month must be between 01 and 12'
  const thisYear = now.getFullYear()
  const thisMonth = now.getMonth() + 1 // getMonth() counts from 0
  if (year < thisYear || (year === thisYear && month < thisMonth)) return 'This card has expired'
  return ''
}

export function validateCvv(value: string): string {
  if (!value) return 'Enter the CVV'
  if (!/^\d{3}$/.test(value)) return 'CVV is the 3 digits on the back'
  return ''
}
