// Grey placeholder with the same shape as ProductCard, so the layout doesn't jump when data arrives.
export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col border-2 border-ink bg-paper shadow-hard">
      <div className="skeleton aspect-square border-b-2 border-ink" />
      <div className="flex flex-col gap-2 p-3">
        <div className="skeleton h-3 w-1/3" />
        <div className="skeleton h-4 w-4/5" />
        <div className="skeleton h-5 w-1/2" />
        <div className="skeleton mt-2 h-11 w-full" />
      </div>
    </div>
  )
}
