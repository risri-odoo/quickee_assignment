// Fixed to the bottom so it stays visible on every screen.
// Layout adds bottom padding to <main> so content is never hidden behind it.
export function Footer() {
  return (
    <footer className="print:hidden fixed inset-x-0 bottom-0 z-50 flex h-10 items-center justify-center border-t-2 border-ink bg-ink text-sm text-cream">
      <p>
        Made with{' '}
        <span role="img" aria-label="love">
          ❤️
        </span>{' '}
        by <span className="font-bold">Ritvik Srivastava</span>
      </p>
    </footer>
  )
}
