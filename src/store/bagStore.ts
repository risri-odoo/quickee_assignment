import { useMemo } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { evaluateCoupon, findCoupon, type CouponResult } from '../data/coupons'
import { getProductById, type Product, type Variant } from '../data/products'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

// A bag line stores only WHAT was picked (id + variant + qty), never the price.
// Prices are always looked up from the catalogue, so a stale price can never
// sit in localStorage and show up later.
export type BagItem = {
  lineId: string // productId + size + colour, see makeLineId()
  productId: string
  variant: Variant
  qty: number
}

// A bag line joined with its product and its line totals, ready to display.
export type BagLine = {
  item: BagItem
  product: Product
  lineTotal: number // price x qty
  lineMRP: number // mrp x qty
}

export type BagTotals = {
  lines: BagLine[]
  itemCount: number // number of pairs, i.e. sum of qty
  totalMRP: number // sum of MRP x qty
  discount: number // savings from MRP to selling price
  subtotal: number // totalMRP - discount (what the products cost)
  coupon: CouponResult | null // null = no coupon applied
  couponDiscount: number
  delivery: number
  amountForFreeDelivery: number // how much more to add for free delivery (0 if already free)
  savings: number // discount + couponDiscount, for "You're saving ₹X"
  payable: number // the final amount to pay
}

// The numbers a receipt needs. Checkout and Success use this smaller shape, and an
// order snapshot stores it, so the receipt looks the same everywhere.
export type ReceiptTotals = Pick<
  BagTotals,
  'itemCount' | 'totalMRP' | 'discount' | 'couponDiscount' | 'delivery' | 'payable'
>

type BagState = {
  items: BagItem[]
  couponCode: string | null // only the CODE is stored; its rules live in data/coupons.ts
  add: (productId: string, variant: Variant) => void
  remove: (lineId: string) => void
  restore: (item: BagItem, index: number) => void // used by "Undo" after remove
  updateQty: (lineId: string, qty: number) => void
  changeVariant: (lineId: string, variant: Variant) => void
  applyCoupon: (code: string) => void
  removeCoupon: () => void
  clear: () => void // empties the bag and drops the coupon (after an order is placed)
}

// ---------------------------------------------------------------------------
// Rules (kept as named constants so they are easy to find and change)
// ---------------------------------------------------------------------------

export const MIN_QTY_PER_LINE = 1
export const MAX_QTY_PER_LINE = 10
export const FREE_DELIVERY_THRESHOLD = 999
export const DELIVERY_FEE = 49

// Same product in the same size and colour = same line. Adding it again bumps qty.
export function makeLineId(productId: string, variant: Variant): string {
  return `${productId}__${variant.size}__${variant.colour}`
}

const clampQty = (qty: number) =>
  Math.min(MAX_QTY_PER_LINE, Math.max(MIN_QTY_PER_LINE, Math.floor(qty)))

/** ₹0 at or above ₹999 (and for an empty bag), otherwise ₹49. */
export function deliveryFee(subtotal: number): number {
  if (subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD) return 0
  return DELIVERY_FEE
}

// ---------------------------------------------------------------------------
// Totals: the ONLY place money is calculated.
// A pure function: give it items, a coupon code and the time, get numbers back.
// ---------------------------------------------------------------------------

export function computeTotals(
  items: BagItem[],
  couponCode: string | null,
  now: Date = new Date(),
): BagTotals {
  const lines: BagLine[] = []
  let itemCount = 0
  let totalMRP = 0
  let subtotal = 0

  for (const item of items) {
    const product = getProductById(item.productId)
    if (!product) continue // product removed from catalogue: ignore that line
    const lineTotal = product.price * item.qty
    const lineMRP = product.mrp * item.qty
    lines.push({ item, product, lineTotal, lineMRP })
    itemCount += item.qty
    totalMRP += lineMRP
    subtotal += lineTotal
  }

  const discount = totalMRP - subtotal

  // The coupon works on the price after product discounts (the subtotal).
  // An unknown code (e.g. a coupon deleted from the list) counts as invalid.
  let coupon: CouponResult | null = null
  if (couponCode) {
    const found = findCoupon(couponCode)
    coupon = found
      ? evaluateCoupon(found, subtotal, now)
      : { ok: false, reason: 'This code no longer exists' }
  }
  const couponDiscount = coupon?.ok ? coupon.discount : 0

  // Free delivery is judged on the product subtotal, before the coupon, so applying
  // a coupon can never suddenly add a delivery fee.
  const delivery = deliveryFee(subtotal)
  const amountForFreeDelivery = delivery === 0 ? 0 : FREE_DELIVERY_THRESHOLD - subtotal

  // couponDiscount is never more than subtotal (see evaluateCoupon), so this is never negative.
  const payable = subtotal - couponDiscount + delivery

  return {
    lines,
    itemCount,
    totalMRP,
    discount,
    subtotal,
    coupon,
    couponDiscount,
    delivery,
    amountForFreeDelivery,
    savings: discount + couponDiscount,
    payable,
  }
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useBagStore = create<BagState>()(
  // persist() saves the state to localStorage on every change and loads it on startup,
  // which is how the bag survives a page refresh.
  persist(
    (set) => ({
      items: [],
      couponCode: null,

      add: (productId, variant) =>
        set((state) => {
          const lineId = makeLineId(productId, variant)
          const existing = state.items.find((i) => i.lineId === lineId)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.lineId === lineId ? { ...i, qty: clampQty(i.qty + 1) } : i,
              ),
            }
          }
          return { items: [...state.items, { lineId, productId, variant, qty: 1 }] }
        }),

      remove: (lineId) =>
        set((state) => ({ items: state.items.filter((i) => i.lineId !== lineId) })),

      restore: (item, index) =>
        set((state) => {
          // If the same size/colour was added again in the meantime, merge into it.
          if (state.items.some((i) => i.lineId === item.lineId)) {
            return {
              items: state.items.map((i) =>
                i.lineId === item.lineId ? { ...i, qty: clampQty(i.qty + item.qty) } : i,
              ),
            }
          }
          // Otherwise put it back where it was, so the list doesn't jump around.
          const items = [...state.items]
          items.splice(Math.min(index, items.length), 0, item)
          return { items }
        }),

      updateQty: (lineId, qty) =>
        set((state) => ({
          items: state.items.map((i) => (i.lineId === lineId ? { ...i, qty: clampQty(qty) } : i)),
        })),

      changeVariant: (lineId, variant) =>
        set((state) => {
          const line = state.items.find((i) => i.lineId === lineId)
          if (!line) return state
          const newLineId = makeLineId(line.productId, variant)
          if (newLineId === lineId) return state

          // If the bag already has that exact size/colour, merge the two lines
          // instead of showing the same shoe twice.
          const target = state.items.find((i) => i.lineId === newLineId)
          if (target) {
            return {
              items: state.items
                .filter((i) => i.lineId !== lineId)
                .map((i) =>
                  i.lineId === newLineId ? { ...i, qty: clampQty(i.qty + line.qty) } : i,
                ),
            }
          }
          return {
            items: state.items.map((i) =>
              i.lineId === lineId ? { ...i, lineId: newLineId, variant } : i,
            ),
          }
        }),

      // The Coupons page checks the coupon with evaluateCoupon() before calling this.
      applyCoupon: (code) => set({ couponCode: code }),
      removeCoupon: () => set({ couponCode: null }),
      clear: () => set({ items: [], couponCode: null }),
    }),
    {
      name: 'kickback-bag', // localStorage key
      version: 1, // bump if the saved shape changes, so old data can be migrated
      // Only save data. Functions cannot be stored in JSON anyway.
      partialize: (state) => ({ items: state.items, couponCode: state.couponCode }),
    },
  ),
)

// ---------------------------------------------------------------------------
// Hooks for components
// ---------------------------------------------------------------------------

/** All bag totals. Re-computed only when items or the coupon change. */
export function useBagTotals(): BagTotals {
  const items = useBagStore((s) => s.items)
  const couponCode = useBagStore((s) => s.couponCode)
  // useMemo, not a selector that returns a new object: Zustand compares selector
  // results by reference, so returning a fresh object each time would re-render forever.
  return useMemo(() => computeTotals(items, couponCode), [items, couponCode])
}

/** Number of pairs in the bag, for the header badge. Returns a number, so it is cheap to select. */
export function useBagCount(): number {
  return useBagStore((s) => s.items.reduce((sum, i) => sum + i.qty, 0))
}
