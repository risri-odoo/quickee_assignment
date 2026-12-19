import { useMemo } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { SAVED_ADDRESSES, type Address } from '../data/addresses'
import type { PaymentMethod } from '../lib/payment'

// Checkout preferences that are safe to keep between visits:
// addresses the shopper added, which address is selected, and the last payment
// METHOD TYPE ('upi', 'card'...). Card numbers, CVV and UPI IDs are never stored here.

type CheckoutState = {
  customAddresses: Address[] // added via "Add new"; the mock ones come from data/addresses
  selectedAddressId: string
  lastMethod: PaymentMethod | null
  addAddress: (address: Omit<Address, 'id'>) => string // returns the new id
  selectAddress: (id: string) => void
  setLastMethod: (method: PaymentMethod) => void
}

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      customAddresses: [],
      selectedAddressId: SAVED_ADDRESSES[0].id,
      lastMethod: null,

      addAddress: (address) => {
        const id = `addr-${Date.now()}`
        set((state) => ({
          customAddresses: [...state.customAddresses, { ...address, id }],
          selectedAddressId: id, // a newly added address becomes the selected one
        }))
        return id
      },
      selectAddress: (id) => set({ selectedAddressId: id }),
      setLastMethod: (method) => set({ lastMethod: method }),
    }),
    {
      name: 'kickback-checkout',
      version: 1,
      partialize: (s) => ({
        customAddresses: s.customAddresses,
        selectedAddressId: s.selectedAddressId,
        lastMethod: s.lastMethod,
      }),
    },
  ),
)

/** Mock addresses followed by the shopper's own. */
export function useAddresses(): Address[] {
  const custom = useCheckoutStore((s) => s.customAddresses)
  return useMemo(() => [...SAVED_ADDRESSES, ...custom], [custom])
}

/** The selected address, or the first one if the saved id no longer exists. */
export function useSelectedAddress(): Address {
  const addresses = useAddresses()
  const selectedId = useCheckoutStore((s) => s.selectedAddressId)
  return addresses.find((a) => a.id === selectedId) ?? addresses[0]
}
