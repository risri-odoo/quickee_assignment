import type { Address } from '../data/addresses'
import type { BagTotals, ReceiptTotals } from '../store/bagStore'
import type { PaymentMethod } from './payment'

// The order "snapshot": a frozen copy of everything Success needs, taken BEFORE the
// bag is cleared. Saved to localStorage (see orderStore) so a refresh still shows it.
// It holds a payment LABEL ("Visa •••• 4242"), never card numbers or CVV.

export type OrderLine = {
  productId: string
  brand: string
  name: string
  image: string
  size: string
  colour: string
  qty: number
  lineTotal: number
}

export type Order = {
  id: string
  placedAt: string // ISO date-time
  estimatedDelivery: string // ISO date
  lines: OrderLine[]
  totals: ReceiptTotals
  couponCode: string | null
  method: PaymentMethod
  paymentLabel: string
  address: Address
}

// No 0/O or 1/I, so an ID read out over the phone can't be misheard.
const ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** "KB-8F3K2Q". Uses crypto.getRandomValues, which is better random than Math.random. */
export function generateOrderId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  const chars = Array.from(bytes, (b) => ID_ALPHABET[b % ID_ALPHABET.length])
  return `KB-${chars.join('')}`
}

/** Delivery date `businessDays` days after `from`, not counting Sundays. */
export function estimateDelivery(from: Date, businessDays = 4): Date {
  const date = new Date(from)
  let added = 0
  while (added < businessDays) {
    date.setDate(date.getDate() + 1)
    if (date.getDay() !== 0) added++ // getDay() is 0 on Sunday
  }
  return date
}

/** Builds the snapshot from what's in the bag right now. Copies numbers, calculates nothing new. */
export function buildOrder(input: {
  totals: BagTotals
  couponCode: string | null
  method: PaymentMethod
  paymentLabel: string
  address: Address
  now: Date
}): Order {
  const { totals, now } = input
  return {
    id: generateOrderId(),
    placedAt: now.toISOString(),
    estimatedDelivery: estimateDelivery(now).toISOString(),
    lines: totals.lines.map(({ item, product, lineTotal }) => ({
      productId: product.id,
      brand: product.brand,
      name: product.name,
      image: product.image,
      size: item.variant.size,
      colour: item.variant.colour,
      qty: item.qty,
      lineTotal,
    })),
    totals: {
      itemCount: totals.itemCount,
      totalMRP: totals.totalMRP,
      discount: totals.discount,
      couponDiscount: totals.couponDiscount,
      delivery: totals.delivery,
      payable: totals.payable,
    },
    couponCode: totals.couponDiscount > 0 ? input.couponCode : null,
    method: input.method,
    paymentLabel: input.paymentLabel,
    address: input.address,
  }
}
