import { formatINR, formatShortDate } from '../lib/format'

// Coupon definitions plus the ONE function that decides whether a coupon works
// and how much it takes off. Plain data and pure functions: no React, no store.

export type Coupon = {
  code: string
  title: string
  description: string
  type: 'flat' | 'percent'
  value: number // rupees for 'flat', a percentage for 'percent'
  maxDiscount?: number // cap in rupees, only used by 'percent' coupons
  minOrder: number // bag subtotal (after product discounts) needed to use it
  expiry: string // ISO date 'YYYY-MM-DD'; the coupon works until the end of that day
  terms: string[]
}

// A "discriminated union": check `ok` and TypeScript knows which other field exists.
export type CouponResult = { ok: true; discount: number } | { ok: false; reason: string }

export const COUPONS: Coupon[] = [
  {
    code: 'KICK200',
    title: '₹200 off',
    description: 'Flat ₹200 off on orders above ₹1,499',
    type: 'flat',
    value: 200,
    minOrder: 1499,
    expiry: '2027-03-31',
    terms: [
      'Valid on orders with a bag value of ₹1,499 or more.',
      'Bag value is counted after product discounts.',
      'One coupon per order.',
    ],
  },
  {
    code: 'RETRO15',
    title: '15% off',
    description: '15% off up to ₹300 on orders above ₹1,999',
    type: 'percent',
    value: 15,
    maxDiscount: 300,
    minOrder: 1999,
    expiry: '2027-01-31',
    terms: [
      'Maximum discount is ₹300.',
      'Valid on orders with a bag value of ₹1,999 or more.',
      'One coupon per order.',
    ],
  },
  {
    code: 'LACEUP',
    title: '₹100 off',
    description: '₹100 off your first pair, no strings attached',
    type: 'flat',
    value: 100,
    minOrder: 999,
    expiry: '2027-06-30',
    terms: ['Valid on orders of ₹999 or more.', 'One coupon per order.'],
  },
  {
    code: 'SOLE10',
    title: '10% off',
    description: '10% off up to ₹1,000 on orders above ₹4,999',
    type: 'percent',
    value: 10,
    maxDiscount: 1000,
    minOrder: 4999,
    expiry: '2027-02-28',
    terms: [
      'Maximum discount is ₹1,000.',
      'Valid on orders with a bag value of ₹4,999 or more.',
      'One coupon per order.',
    ],
  },
  {
    // High minimum on purpose, so it is usually locked.
    code: 'BIGHAUL',
    title: '₹2,000 off',
    description: '₹2,000 off when you stock up: orders above ₹14,999',
    type: 'flat',
    value: 2000,
    minOrder: 14999,
    expiry: '2027-03-31',
    terms: [
      'Valid on orders with a bag value of ₹14,999 or more.',
      'Cannot be combined with other offers.',
    ],
  },
  {
    // Already expired, so the "expired" path can be seen.
    code: 'EARLYBIRD',
    title: '25% off',
    description: '25% off up to ₹750, for early winter-sale shoppers',
    type: 'percent',
    value: 25,
    maxDiscount: 750,
    minOrder: 1999,
    expiry: '2026-12-12',
    terms: ['Maximum discount is ₹750.', 'Valid till 12 Dec 2026.'],
  },
]

/** Codes are compared trimmed and upper-cased, so " kick200 " finds KICK200. */
export function normaliseCode(input: string): string {
  return input.trim().toUpperCase()
}

export function findCoupon(code: string): Coupon | undefined {
  const wanted = normaliseCode(code)
  return COUPONS.find((c) => c.code === wanted)
}

/**
 * All coupon rules live here.
 * `subtotal` is the bag value AFTER product discounts (what the products cost).
 * `now` is passed in instead of read inside, so the function stays pure and testable.
 */
export function evaluateCoupon(coupon: Coupon, subtotal: number, now: Date): CouponResult {
  // `T23:59:59` without a "Z" means local time: the coupon lasts the whole expiry day
  // in the shopper's timezone, not until 5:30 am IST (which is midnight UTC).
  const expiresAt = new Date(`${coupon.expiry}T23:59:59`)
  if (now > expiresAt) {
    return { ok: false, reason: `Expired on ${formatShortDate(coupon.expiry)}` }
  }

  if (subtotal < coupon.minOrder) {
    return { ok: false, reason: `Add ${formatINR(coupon.minOrder - subtotal)} more to unlock` }
  }

  let discount =
    coupon.type === 'flat' ? coupon.value : Math.round((subtotal * coupon.value) / 100)

  if (coupon.maxDiscount !== undefined) discount = Math.min(discount, coupon.maxDiscount)

  // Never take off more than the products cost, so the payable amount can't go negative.
  discount = Math.min(discount, subtotal)

  return { ok: true, discount }
}
