import { useEffect, useMemo, useState } from 'react'
import { FilterBar, type CategoryFilter, type SortKey } from '../components/FilterBar'
import { ProductCard } from '../components/ProductCard'
import { ProductCardSkeleton } from '../components/ProductCardSkeleton'
import { discountPercent, type Product, type Variant } from '../data/products'
import { fetchProducts } from '../lib/fakeApi'
import { useBagStore } from '../store/bagStore'

const SKELETON_COUNT = 8

export function ProductListPage() {
  // null = still loading. A separate isLoading flag could get out of sync with the data.
  const [products, setProducts] = useState<Product[] | null>(null)
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [brand, setBrand] = useState('')
  const [sort, setSort] = useState<SortKey>('featured')
  // Only one picker open at a time, so the page (not each card) owns which one it is.
  const [pickerFor, setPickerFor] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // Select just the action. Actions never change, so this never causes a re-render.
  const addToBag = useBagStore((s) => s.add)

  // "Fetch" products once on mount.
  useEffect(() => {
    let cancelled = false // ignore the result if the page unmounted before it arrived
    fetchProducts().then((data) => {
      if (!cancelled) setProducts(data)
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Hide the "added" message after a moment.
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  // Filter first, then sort. Derived from state on render, so there is no second copy to keep in sync.
  const visible = useMemo(() => {
    if (!products) return []
    const filtered = products.filter(
      (p) => (category === 'All' || p.category === category) && (brand === '' || p.brand === brand),
    )
    // Copy before sorting: Array.sort changes the array in place.
    const sorted = [...filtered]
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price)
    if (sort === 'discount') sorted.sort((a, b) => discountPercent(b) - discountPercent(a))
    return sorted // 'featured' keeps catalogue order
  }, [products, category, brand, sort])

  const clearFilters = () => {
    setCategory('All')
    setBrand('')
  }

  const handleAdd = (product: Product, variant: Variant) => {
    addToBag(product.id, variant)
    setPickerFor(null)
    setToast(`Added ${product.name} (${variant.size}, ${variant.colour}) to your bag`)
  }

  const isLoading = products === null

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-4xl leading-none uppercase sm:text-5xl">
            The Rack<span className="text-tomato">.</span>
          </h1>
          <p className="mt-2 max-w-md text-muted">
            Retro sneakers, re-issued. Hand-picked pairs, honest prices.
          </p>
        </div>
        {/* aria-live: screen readers announce the new count whenever filters change. */}
        <p aria-live="polite" className="text-sm font-bold uppercase tracking-wider">
          {isLoading ? 'Loading…' : `${visible.length} ${visible.length === 1 ? 'pair' : 'pairs'}`}
        </p>
      </div>

      <FilterBar
        category={category}
        brand={brand}
        sort={sort}
        onCategoryChange={setCategory}
        onBrandChange={setBrand}
        onSortChange={setSort}
      />

      {isLoading ? (
        <ul aria-busy="true" aria-label="Loading products" className={GRID}>
          {Array.from({ length: SKELETON_COUNT }, (_, i) => (
            <li key={i}>
              <ProductCardSkeleton />
            </li>
          ))}
        </ul>
      ) : visible.length === 0 ? (
        <EmptyState onClear={clearFilters} />
      ) : (
        <ul className={GRID}>
          {visible.map((p) => (
            <li key={p.id} className="flex">
              <ProductCard
                product={p}
                isPickerOpen={pickerFor === p.id}
                onOpenPicker={() => setPickerFor(p.id)}
                onClosePicker={() => setPickerFor(null)}
                onAdd={handleAdd}
              />
            </li>
          ))}
        </ul>
      )}

      {/* Always in the DOM so screen readers pick up the change. Sits above the fixed footer. */}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-14 z-50 flex justify-center px-4"
      >
        {toast && (
          <p className="animate-sheet border-2 border-ink bg-paper px-4 py-3 text-sm font-bold shadow-hard">
            ✓ {toast}
          </p>
        )}
      </div>
    </>
  )
}

// 2 columns at 360px, up to 4 on wide screens. `[&>li>*]:w-full` stretches each card to fill its cell.
const GRID = 'grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 [&>li>*]:w-full'

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 border-2 border-dashed border-ink px-6 py-14 text-center">
      <p aria-hidden="true" className="text-5xl">
        👟
      </p>
      <h2 className="font-display text-2xl uppercase">No pairs match that</h2>
      <p className="max-w-sm text-muted">
        Nothing on the rack fits those filters. Try another category or brand.
      </p>
      <button type="button" onClick={onClear} className="btn bg-tomato">
        Clear filters
      </button>
    </div>
  )
}
