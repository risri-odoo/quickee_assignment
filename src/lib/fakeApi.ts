import { PRODUCTS, type Product } from '../data/products'

// There is no backend. This pretends to be a network call so the UI has a real
// loading state to handle (skeletons), just like it would against a live API.
const FAKE_LATENCY_MS = 700

export function fetchProducts(): Promise<Product[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(PRODUCTS), FAKE_LATENCY_MS)
  })
}
