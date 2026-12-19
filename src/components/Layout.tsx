import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useCouponGuard } from '../store/useCouponGuard'
import { Footer } from './Footer'
import { Header } from './Header'
import { Toaster } from './Toaster'

// The frame shared by every screen. <Outlet /> is where the current route's page renders.
export function Layout() {
  // Lives here (not on the Bag page) so a coupon is checked whichever screen is open.
  useCouponGuard()

  // Start each new screen at the top. <BrowserRouter> keeps the old scroll position,
  // so without this Checkout would open halfway down if the Bag page was scrolled.
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // After a route change, move keyboard focus to the new page's <h1>. Otherwise the
  // link that was pressed disappears, focus falls back to <body>, the next Tab starts
  // from somewhere odd, and screen readers announce nothing. Child effects run before
  // this one, so the new page's <h1> is already in the DOM here.
  // Comparing with the previous path (not a "first render" flag) skips the first load
  // even in development, where React StrictMode runs every effect twice on mount.
  const previousPath = useRef(pathname)
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    const heading = document.querySelector<HTMLElement>('main h1')
    if (heading) {
      heading.tabIndex = -1 // focusable from code, but not a Tab stop
      heading.focus({ preventScroll: true })
    }
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Lets keyboard users jump past the header. Hidden until it gets focus. */}
      <a
        href="#main"
        className="sr-only z-60 bg-tomato px-4 py-3 font-bold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <Header />
      {/* pb-16 leaves room for the fixed 40px footer. tabIndex={-1} lets the skip link
          move focus here (instead of only scrolling). */}
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-16">
        <Outlet />
      </main>
      <Toaster />
      <Footer />
    </div>
  )
}
