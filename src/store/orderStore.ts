import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Order } from '../lib/order'

// Holds the order that was just placed, so /success survives a refresh.
// Only one order is kept: this is a confirmation screen, not an order history.

type OrderState = {
  lastOrder: Order | null
  setLastOrder: (order: Order) => void
  clearLastOrder: () => void
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      lastOrder: null,
      setLastOrder: (order) => set({ lastOrder: order }),
      clearLastOrder: () => set({ lastOrder: null }),
    }),
    {
      name: 'kickback-last-order',
      version: 1,
      partialize: (s) => ({ lastOrder: s.lastOrder }),
    },
  ),
)
