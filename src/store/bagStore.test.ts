import { beforeEach, describe, expect, it } from 'vitest'
import { computeTotals, deliveryFee, useBagStore, type BagItem } from './bagStore'

const NOW = new Date('2026-12-20T12:00:00')

// Real catalogue products: Canvas Slip Lite ₹799 (MRP ₹1,299), Dash '84 ₹3,499 (MRP ₹4,999).
const canvas = (qty = 1): BagItem => ({
  lineId: 'tc-canvas-lite__UK 8__Natural',
  productId: 'tc-canvas-lite',
  variant: { size: 'UK 8', colour: 'Natural' },
  qty,
})
const dash = (qty = 1): BagItem => ({
  lineId: 'kb-dash-84__UK 9__Tomato Red',
  productId: 'kb-dash-84',
  variant: { size: 'UK 9', colour: 'Tomato Red' },
  qty,
})

describe('computeTotals', () => {
  it('is all zeros for an empty bag (and no delivery fee)', () => {
    const t = computeTotals([], null, NOW)
    expect(t).toMatchObject({
      itemCount: 0,
      totalMRP: 0,
      discount: 0,
      subtotal: 0,
      couponDiscount: 0,
      delivery: 0,
      payable: 0,
    })
  })

  it('charges ₹49 delivery below ₹999', () => {
    const t = computeTotals([canvas()], null, NOW)
    expect(t).toMatchObject({
      itemCount: 1,
      totalMRP: 1299,
      discount: 500,
      subtotal: 799,
      delivery: 49,
      amountForFreeDelivery: 200,
      payable: 848,
    })
  })

  it('makes delivery free at ₹999 and above', () => {
    const t = computeTotals([canvas(2)], null, NOW)
    expect(t.subtotal).toBe(1598)
    expect(t.delivery).toBe(0)
    expect(t.amountForFreeDelivery).toBe(0)
    expect(t.payable).toBe(1598)
  })

  it('returns line totals so the UI never multiplies', () => {
    const t = computeTotals([dash(2)], null, NOW)
    expect(t.lines[0]).toMatchObject({ lineTotal: 6998, lineMRP: 9998 })
  })

  it('applies a valid coupon to the subtotal and adds it to savings', () => {
    // 3,499 + 799 = 4,298; RETRO15 is 15% capped at ₹300
    const t = computeTotals([dash(), canvas()], 'RETRO15', NOW)
    expect(t.coupon).toEqual({ ok: true, discount: 300 })
    expect(t.couponDiscount).toBe(300)
    expect(t.payable).toBe(3998)
    expect(t.savings).toBe(t.discount + 300)
  })

  it('gives no discount for a coupon that no longer qualifies, and says why', () => {
    const t = computeTotals([canvas()], 'KICK200', NOW)
    expect(t.coupon).toEqual({ ok: false, reason: 'Add ₹700 more to unlock' })
    expect(t.couponDiscount).toBe(0)
    expect(t.payable).toBe(848)
  })

  it('treats an unknown coupon code as invalid', () => {
    const t = computeTotals([dash()], 'GONE', NOW)
    expect(t.coupon).toEqual({ ok: false, reason: 'This code no longer exists' })
  })

  it('judges free delivery before the coupon, so a coupon never adds a fee', () => {
    // Canvas x2 = 1,598 (free delivery). KICK200 takes it to 1,398, still free.
    const t = computeTotals([canvas(2)], 'KICK200', NOW)
    expect(t.delivery).toBe(0)
    expect(t.payable).toBe(1398)
  })

  it('skips lines whose product no longer exists', () => {
    const ghost: BagItem = { ...canvas(), lineId: 'x', productId: 'deleted-shoe' }
    const t = computeTotals([ghost, canvas()], null, NOW)
    expect(t.lines).toHaveLength(1)
    expect(t.itemCount).toBe(1)
  })
})

describe('deliveryFee', () => {
  it('flips exactly at ₹999', () => {
    expect(deliveryFee(0)).toBe(0)
    expect(deliveryFee(1)).toBe(49)
    expect(deliveryFee(998)).toBe(49)
    expect(deliveryFee(999)).toBe(0)
    expect(deliveryFee(1000)).toBe(0)
  })
})

describe('bag actions', () => {
  const state = () => useBagStore.getState()

  beforeEach(() => {
    useBagStore.setState({ items: [], couponCode: null })
  })

  it('adding the same size and colour bumps the quantity', () => {
    state().add('kb-dash-84', { size: 'UK 9', colour: 'Tomato Red' })
    state().add('kb-dash-84', { size: 'UK 9', colour: 'Tomato Red' })
    expect(state().items).toHaveLength(1)
    expect(state().items[0].qty).toBe(2)
  })

  it('keeps quantity between 1 and 10', () => {
    useBagStore.setState({ items: [dash()] })
    state().updateQty(dash().lineId, 99)
    expect(state().items[0].qty).toBe(10)
    state().updateQty(dash().lineId, 0)
    expect(state().items[0].qty).toBe(1)
  })

  it('merges lines when a variant is changed to one already in the bag', () => {
    useBagStore.setState({
      items: [
        dash(2),
        {
          ...dash(1),
          lineId: 'kb-dash-84__UK 10__Bone White',
          variant: { size: 'UK 10', colour: 'Bone White' },
        },
      ],
    })
    state().changeVariant('kb-dash-84__UK 10__Bone White', { size: 'UK 9', colour: 'Tomato Red' })
    expect(state().items).toEqual([dash(3)])
  })

  it('restores a removed line at its old position', () => {
    useBagStore.setState({ items: [dash(), canvas()] })
    state().remove(dash().lineId)
    state().restore(dash(), 0)
    expect(state().items.map((i) => i.productId)).toEqual(['kb-dash-84', 'tc-canvas-lite'])
  })

  it('clear empties the bag and drops the coupon', () => {
    useBagStore.setState({ items: [dash()], couponCode: 'RETRO15' })
    state().clear()
    expect(state().items).toEqual([])
    expect(state().couponCode).toBeNull()
  })
})
