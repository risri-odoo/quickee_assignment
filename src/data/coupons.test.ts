import { describe, expect, it } from 'vitest'
import { evaluateCoupon, findCoupon, normaliseCode, type Coupon } from './coupons'

const NOW = new Date('2026-12-20T12:00:00')

// Small test coupons, so these tests don't break when the real list changes.
const flat200: Coupon = {
  code: 'FLAT200',
  title: '',
  description: '',
  type: 'flat',
  value: 200,
  minOrder: 1499,
  expiry: '2027-03-31',
  terms: [],
}
const pct15: Coupon = {
  ...flat200,
  code: 'PCT15',
  type: 'percent',
  value: 15,
  maxDiscount: 300,
  minOrder: 1999,
}

describe('evaluateCoupon', () => {
  it('gives a flat discount at or above the minimum', () => {
    expect(evaluateCoupon(flat200, 1499, NOW)).toEqual({ ok: true, discount: 200 })
    expect(evaluateCoupon(flat200, 5000, NOW)).toEqual({ ok: true, discount: 200 })
  })

  it('says how much more to add when below the minimum', () => {
    expect(evaluateCoupon(flat200, 1259, NOW)).toEqual({
      ok: false,
      reason: 'Add ₹240 more to unlock',
    })
  })

  it('works out percent discounts on the subtotal', () => {
    // 15% of 1,999 = 299.85, rounded to 300
    expect(evaluateCoupon(pct15, 1999, NOW)).toEqual({ ok: true, discount: 300 })
    expect(evaluateCoupon({ ...pct15, maxDiscount: undefined }, 2000, NOW)).toEqual({
      ok: true,
      discount: 300,
    })
  })

  it('caps percent discounts at maxDiscount', () => {
    expect(evaluateCoupon(pct15, 10000, NOW)).toEqual({ ok: true, discount: 300 })
  })

  it('never takes off more than the subtotal', () => {
    const huge = { ...flat200, value: 5000, minOrder: 0 }
    expect(evaluateCoupon(huge, 799, NOW)).toEqual({ ok: true, discount: 799 })
  })

  it('rejects expired coupons with the date', () => {
    const expired = { ...flat200, expiry: '2026-12-12' }
    expect(evaluateCoupon(expired, 5000, NOW)).toEqual({ ok: false, reason: 'Expired on 12 Dec' })
  })

  it('still works late on the expiry day (local time, not UTC)', () => {
    const endsToday = { ...flat200, expiry: '2026-12-20' }
    expect(evaluateCoupon(endsToday, 5000, new Date('2026-12-20T23:30:00')).ok).toBe(true)
    expect(evaluateCoupon(endsToday, 5000, new Date('2026-12-21T00:00:01')).ok).toBe(false)
  })

  it('checks expiry before the minimum order', () => {
    const expired = { ...flat200, expiry: '2026-12-12' }
    expect(evaluateCoupon(expired, 0, NOW)).toEqual({ ok: false, reason: 'Expired on 12 Dec' })
  })
})

describe('coupon codes', () => {
  it('trims and upper-cases input', () => {
    expect(normaliseCode('  kick200 ')).toBe('KICK200')
  })

  it('finds real coupons case-insensitively and returns undefined for unknown codes', () => {
    expect(findCoupon(' retro15 ')?.code).toBe('RETRO15')
    expect(findCoupon('NOPE')).toBeUndefined()
  })
})
