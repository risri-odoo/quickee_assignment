import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { BagPage } from './pages/BagPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { CouponsPage } from './pages/CouponsPage'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { ProductListPage } from './pages/ProductListPage'
import { SuccessPage } from './pages/SuccessPage'

// All routes in one place. Layout wraps every page, so header and footer appear everywhere.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ProductListPage />} />
        <Route path="bag" element={<BagPage />} />
        <Route path="coupons" element={<CouponsPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="success" element={<SuccessPage />} />
        <Route path="*" element={<PlaceholderPage title="Page not found" />} />
      </Route>
    </Routes>
  )
}
