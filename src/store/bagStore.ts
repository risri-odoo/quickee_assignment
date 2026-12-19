import { useMemo } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getProductById, type Variant } from '../data/products'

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

export type BagTotals = {
  itemCount: number // number of pairs, i.e. sum of qty
  totalMRP: number // sum of MRP x qty
  discount: number // savings from MRP to selling price
  subtotal: number // totalMRP - discount (what the products cost)
  couponDiscount: number
  delivery: number
  payable: number // the final amount to pay
}

type BagState = {
  items: BagItem[]
  couponCode: string | null // used by the Coupons screen later
  add: (productId: string, variant: Variant) => void
  remove: (lineId: string) => void
  updateQty: (lineId: string, qty: number) => void
  changeVariant: (lineId: string, variant: Variant) => void
}

// ---------------------------------------------------------------------------
// Rules (kept as named constants so they are easy to find and change)
// ---------------------------------------------------------------------------

export const MAX_QTY_PER_LINE = 10
export const FREE_DELIVERY_THRESHOLD = 999
export const DELIVERY_FEE = 49

// Same product in the same size and colour = same line. Adding it again bumps qty.
function makeLineId(productId: string, variant: Variant): string {
  return `${productId}__${variant.size}__${variant.colour}`
}

const clampQty = (qty: number) => Math.min(MAX_QTY_PER_LINE, Math.max(1, Math.floor(qty)))

// ---------------------------------------------------------------------------
// Totals: the ONLY place money is calculated.
// A pure function: give it items, get numbers back. No React, so easy to test.
// ---------------------------------------------------------------------------

export function computeTotals(items: BagItem[]): BagTotals {
  let itemCount = 0
  let totalMRP = 0
  let subtotal = 0

  for (const item of items) {
    const product = getProductById(item.productId)
    if (!product) continue // product removed from catalogue: ignore that line
    itemCount += item.qty
    totalMRP += product.mrp * item.qty
    subtotal += product.price * item.qty
  }

  const discount = totalMRP - subtotal
  const couponDiscount = 0 // the Coupons screen will compute this
  // Free delivery is judged on the product subtotal. An empty bag pays nothing.
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE
  const payable = subtotal - couponDiscount + delivery

  return { itemCount, totalMRP, discount, subtotal, couponDiscount, delivery, payable }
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

      updateQty: (lineId, qty) =>
        set((state) => {
          // Going below 1 means "take it out of the bag".
          if (qty < 1) return { items: state.items.filter((i) => i.lineId !== lineId) }
          return {
            items: state.items.map((i) => (i.lineId === lineId ? { ...i, qty: clampQty(qty) } : i)),
          }
        }),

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

/** All bag totals. Re-computed only when items change. */
export function useBagTotals(): BagTotals {
  const items = useBagStore((s) => s.items)
  // useMemo, not a selector that returns a new object: Zustand compares selector
  // results by reference, so returning a fresh object each time would re-render forever.
  return useMemo(() => computeTotals(items), [items])
}

/** Number of pairs in the bag, for the header badge. Returns a number, so it is cheap to select. */
export function useBagCount(): number {
  return useBagStore((s) => s.items.reduce((sum, i) => sum + i.qty, 0))
}
