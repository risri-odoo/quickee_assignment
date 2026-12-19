import { create } from 'zustand'

// One small toast system for the whole app (added to bag, removed with Undo,
// coupon dropped...). Several can show at once, so an Undo toast is never
// pushed away by another message.

export type Toast = {
  id: number
  key?: string // optional name, so a specific toast can be dismissed later
  message: string
  action?: { label: string; onClick: () => void }
}

type ToastState = {
  toasts: Toast[]
  show: (
    message: string,
    options?: { action?: Toast['action']; durationMs?: number; key?: string },
  ) => void
  dismiss: (id: number) => void
  dismissByKey: (key: string) => void
}

const MAX_TOASTS = 3
let nextId = 1

export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],

  show: (message, options = {}) => {
    // Skip a message that is already on screen (also stops React StrictMode's
    // double-run of effects in development from showing the same toast twice).
    if (get().toasts.some((t) => t.message === message)) return

    const id = nextId++
    const toast: Toast = { id, key: options.key, message, action: options.action }
    // Keep only the newest few.
    set((state) => ({ toasts: [...state.toasts, toast].slice(-MAX_TOASTS) }))
    setTimeout(() => get().dismiss(id), options.durationMs ?? 3000)
  },

  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  dismissByKey: (key) => set((state) => ({ toasts: state.toasts.filter((t) => t.key !== key) })),
}))

/** Key of the "coupon removed" toast, so Undo can take it away when it restores the coupon. */
export const COUPON_REMOVED_TOAST = 'coupon-removed'

/** Shortcut so components can call showToast('...') without selecting from the store. */
export const showToast: ToastState['show'] = (message, options) =>
  useToastStore.getState().show(message, options)

export const dismissToastByKey = (key: string) => useToastStore.getState().dismissByKey(key)
