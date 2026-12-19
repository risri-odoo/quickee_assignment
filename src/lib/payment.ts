import { getBankById } from '../data/banks'
import {
  CARD_BRAND_NAMES,
  detectCardBrand,
  validateCardNumber,
  validateCvv,
  validateExpiry,
  validatePersonName,
  validateUpiId,
} from './validation'

// Payment rules in one place: which method is ready, what it's called on the
// receipt, and the fake gateway. No React here.

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod'

export const PAYMENT_METHOD_NAMES: Record<PaymentMethod, string> = {
  upi: 'UPI',
  card: 'Card',
  netbanking: 'Net banking',
  cod: 'Cash on delivery',
}

export type UpiApp = 'gpay' | 'phonepe' | 'paytm'

export const UPI_APPS: { id: UpiApp; name: string }[] = [
  { id: 'gpay', name: 'Google Pay' },
  { id: 'phonepe', name: 'PhonePe' },
  { id: 'paytm', name: 'Paytm' },
]

// Everything the payment panels collect. Lives ONLY in React state on the Checkout
// page: never in a store, never in localStorage. It disappears when the page closes.
export type PaymentDetails = {
  upi: { app: UpiApp | null; upiId: string } // either a quick-pick app or a typed ID
  card: { number: string; expiry: string; cvv: string; name: string } // number: digits only
  netbanking: { bankId: string | null }
}

export const EMPTY_PAYMENT_DETAILS: PaymentDetails = {
  upi: { app: null, upiId: '' },
  card: { number: '', expiry: '', cvv: '', name: '' },
  netbanking: { bankId: null },
}

// Cash on delivery is only offered below this amount.
export const COD_LIMIT = 5000

export function isCodAvailable(payable: number): boolean {
  return payable < COD_LIMIT
}

/**
 * Null when the chosen method is ready to pay. Otherwise a short hint shown
 * under the disabled Pay button, so the shopper knows what's missing.
 */
export function paymentProblem(
  method: PaymentMethod,
  details: PaymentDetails,
  payable: number,
  now: Date,
): string | null {
  switch (method) {
    case 'upi':
      if (details.upi.app) return null
      return validateUpiId(details.upi.upiId) ? 'Pick a UPI app or enter a valid UPI ID' : null
    case 'card': {
      const { number, expiry, cvv, name } = details.card
      const firstError =
        validateCardNumber(number) ||
        validateExpiry(expiry, now) ||
        validateCvv(cvv) ||
        validatePersonName(name)
      return firstError ? 'Complete your card details' : null
    }
    case 'netbanking':
      return details.netbanking.bankId ? null : 'Choose your bank'
    case 'cod':
      return isCodAvailable(payable) ? null : 'Cash on delivery is not available for this order'
  }
}

/** How the method appears on the receipt, e.g. "UPI · name@okaxis" or "Visa •••• 4242". */
export function paymentLabel(method: PaymentMethod, details: PaymentDetails): string {
  switch (method) {
    case 'upi': {
      const app = UPI_APPS.find((a) => a.id === details.upi.app)
      return `UPI · ${app ? app.name : details.upi.upiId.trim()}`
    }
    case 'card': {
      const brand = detectCardBrand(details.card.number)
      // Only the last 4 digits ever leave this function, never the full number.
      return `${brand ? CARD_BRAND_NAMES[brand] : 'Card'} •••• ${details.card.number.slice(-4)}`
    }
    case 'netbanking':
      return `Net banking · ${getBankById(details.netbanking.bankId ?? '')?.name ?? 'Bank'}`
    case 'cod':
      return 'Cash on delivery'
  }
}

// The UPI ID that always fails, so the failure path can be seen and tested.
export const FAILING_UPI_ID = 'fail@upi'
const FAKE_GATEWAY_MS = 2000

/** Pretends to talk to a payment gateway: waits ~2s, then succeeds or fails. */
export function mockPay(method: PaymentMethod, details: PaymentDetails): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const failing =
        method === 'upi' &&
        !details.upi.app &&
        details.upi.upiId.trim().toLowerCase() === FAILING_UPI_ID
      if (failing) {
        reject(new Error('Your bank declined this UPI request. No money was taken.'))
      } else {
        resolve()
      }
    }, FAKE_GATEWAY_MS)
  })
}
