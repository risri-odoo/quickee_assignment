import { useEffect } from 'react'

/**
 * Sets the browser tab title for the current screen, e.g. "Checkout · Kickback".
 * In a single-page app the title never changes on its own, and screen readers
 * announce it on navigation, so every page calls this.
 */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Kickback`
  }, [title])
}
