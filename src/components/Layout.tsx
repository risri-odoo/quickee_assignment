import { useEffect } from 'react'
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
      {/* pb-16 leaves room for the fixed 40px footer. */}
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-16">
        <Outlet />
      </main>
      <Toaster />
      <Footer />
    </div>
  )
}
