import type { ReactNode } from 'react'
import { BRANDS, CATEGORIES, type Category } from '../data/products'

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'discount'
export type CategoryFilter = Category | 'All'

type Props = {
  category: CategoryFilter
  brand: string // '' means all brands
  sort: SortKey
  onCategoryChange: (c: CategoryFilter) => void
  onBrandChange: (b: string) => void
  onSortChange: (s: SortKey) => void
}

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'discount', label: 'Biggest discount' },
]

// A controlled component: it holds no state, it shows what the page tells it to and reports changes.
export function FilterBar(props: Props) {
  const { category, brand, sort, onCategoryChange, onBrandChange, onSortChange } = props

  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      {/* Category chips. aria-pressed tells screen readers which one is on. */}
      <div role="group" aria-label="Filter by category" className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <div className="flex w-max gap-2">
          {(['All', ...CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => onCategoryChange(c)}
              className={`btn px-3.5 ${category === c ? 'bg-ink text-cream' : 'bg-paper'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:flex sm:justify-end">
        <SelectField id="brand" label="Brand" value={brand} onChange={onBrandChange}>
          <option value="">All brands</option>
          {BRANDS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </SelectField>

        <SelectField
          id="sort"
          label="Sort by"
          value={sort}
          onChange={(v) => onSortChange(v as SortKey)}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </SelectField>
      </div>
    </div>
  )
}

// A visible <label> tied to its <select> by id, rather than relying on placeholder text.
function SelectField(props: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={props.id} className="text-xs font-bold uppercase tracking-wider">
        {props.label}
      </label>
      <select
        id={props.id}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        className="min-h-11 w-full cursor-pointer border-2 border-ink bg-paper px-3 font-medium shadow-hard-sm sm:w-52"
      >
        {props.children}
      </select>
    </div>
  )
}
