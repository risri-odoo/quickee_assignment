import { useEffect } from 'react'
import { useBagStore, useBagTotals } from './bagStore'
import { COUPON_REMOVED_TOAST, showToast } from './toastStore'

/**
 * Drops the applied coupon as soon as it stops being valid, and says why.
 * This covers every way that can happen: lowering a quantity, removing a line,
 * a coupon expiring, or an old coupon loaded from localStorage.
 *
 * Mounted once, in Layout. The store itself stays simple (it just holds the code),
 * and the rule ("is it valid?") comes from computeTotals -> evaluateCoupon.
 */
export function useCouponGuard() {
  const couponCode = useBagStore((s) => s.couponCode)
  const removeCoupon = useBagStore((s) => s.removeCoupon)
  const { coupon } = useBagTotals()

  useEffect(() => {
    if (couponCode && coupon && !coupon.ok) {
      removeCoupon()
      showToast(`Coupon ${couponCode} removed. ${coupon.reason}`, {
        durationMs: 5000,
        key: COUPON_REMOVED_TOAST,
      })
    }
  }, [couponCode, coupon, removeCoupon])
}
