import { Link } from 'react-router'

// Stand-in for screens that aren't built yet (Bag, Coupons, Checkout...), so links never 404.
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-start gap-4 border-2 border-dashed border-ink p-8">
      <h1 className="font-display text-3xl uppercase">{title}</h1>
      <p className="text-muted">This screen is coming in the next step.</p>
      <Link to="/" className="btn bg-tomato">
        Back to the rack
      </Link>
    </div>
  )
}
