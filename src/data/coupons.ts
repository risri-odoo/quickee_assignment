// Coupon definitions. Not applied yet: the Coupons screen comes in a later step,
// and bagStore's couponDiscount is 0 until then.

export type Coupon = {
  code: string
  description: string
  type: 'flat' | 'percent'
  value: number // rupees for 'flat', percentage for 'percent'
  minSubtotal: number // bag subtotal needed before the coupon can be used
  maxDiscount?: number // cap for percent coupons
}

export const COUPONS: Coupon[] = [
  {
    code: 'FRESHKICKS',
    description: '₹300 off your first pair',
    type: 'flat',
    value: 300,
    minSubtotal: 1999,
  },
  {
    code: 'RETRO15',
    description: '15% off, up to ₹1,000',
    type: 'percent',
    value: 15,
    minSubtotal: 2999,
    maxDiscount: 1000,
  },
  {
    code: 'DOUBLEUP',
    description: '₹1,000 off when you spend ₹9,999',
    type: 'flat',
    value: 1000,
    minSubtotal: 9999,
  },
]
