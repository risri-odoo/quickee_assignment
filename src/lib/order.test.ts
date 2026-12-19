import { describe, expect, it } from 'vitest'
import { SAVED_ADDRESSES } from '../data/addresses'
import { computeTotals } from '../store/bagStore'
import { buildOrder, estimateDelivery, generateOrderId } from './order'

// Local-time dates (no "Z"), so the weekday is the same wherever the tests run.
const day = (iso: string) => new Date(`${iso}T12:00:00`)
const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

describe('estimateDelivery (4 days, skipping Sundays)', () => {
  it('from Sunday 20 Dec lands on Thursday 24 Dec', () => {
    expect(isoDate(estimateDelivery(day('2026-12-20')))).toBe('2026-12-24')
  })

  it('from Thursday 24 Dec skips Sunday 27 and lands on Tuesday 29 Dec', () => {
    expect(isoDate(estimateDelivery(day('2026-12-24')))).toBe('2026-12-29')
  })

  it('from Saturday 26 Dec skips Sunday and lands on Thursday 31 Dec', () => {
    expect(isoDate(estimateDelivery(day('2026-12-26')))).toBe('2026-12-31')
  })

  it('never lands on a Sunday', () => {
    for (let i = 0; i < 14; i++) {
      const from = day('2026-12-14')
      from.setDate(from.getDate() + i)
      expect(estimateDelivery(from).getDay()).not.toBe(0)
    }
  })
})

describe('generateOrderId', () => {
  it('looks like KB-8F3K2Q and avoids 0/O and 1/I', () => {
    for (let i = 0; i < 50; i++) {
      expect(generateOrderId()).toMatch(/^KB-[A-HJ-NP-Z2-9]{6}$/)
    }
  })
})

describe('buildOrder', () => {
  it('copies the totals and lines from the bag without recalculating', () => {
    const now = day('2026-12-20')
    const totals = computeTotals(
      [
        {
          lineId: 'a',
          productId: 'kb-dash-84',
          variant: { size: 'UK 9', colour: 'Tomato Red' },
          qty: 2,
        },
      ],
      'RETRO15',
      now,
    )
    const order = buildOrder({
      totals,
      couponCode: 'RETRO15',
      method: 'upi',
      paymentLabel: 'UPI · name@okaxis',
      address: SAVED_ADDRESSES[0],
      now,
    })
    expect(order.totals.payable).toBe(totals.payable)
    expect(order.lines).toEqual([
      expect.objectContaining({ name: "Dash '84 Runner", qty: 2, lineTotal: 6998, size: 'UK 9' }),
    ])
    expect(order.couponCode).toBe('RETRO15')
    expect(order.paymentLabel).toBe('UPI · name@okaxis')
  })
})
