import { Link } from 'react-router'
import { usePageTitle } from '../lib/usePageTitle'

// Shown for any URL that doesn't match a route.
export function NotFoundPage() {
  usePageTitle('Page not found')

  return (
    <div className="flex flex-col items-start gap-4 border-2 border-dashed border-ink p-8">
      <h1 className="t-page">Page not found</h1>
      <p className="text-muted">This aisle is empty. The pair you're after is back on the rack.</p>
      <Link to="/" className="btn bg-tomato">
        Back to the rack
      </Link>
    </div>
  )
}
