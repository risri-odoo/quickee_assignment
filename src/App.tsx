import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { ProductListPage } from './pages/ProductListPage'

// All routes in one place. Layout wraps every page, so header and footer appear everywhere.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ProductListPage />} />
        <Route path="bag" element={<PlaceholderPage title="Your bag" />} />
        <Route path="*" element={<PlaceholderPage title="Page not found" />} />
      </Route>
    </Routes>
  )
}
