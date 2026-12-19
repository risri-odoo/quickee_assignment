import { useToastStore } from '../store/toastStore'

/**
 * Renders toasts from the toast store. Mounted once, in Layout.
 * Position: bottom of the screen like a snackbar. On mobile it sits higher (bottom-28)
 * to clear both the footer and the Bag page's sticky checkout bar.
 */
export function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  const dismiss = useToastStore((s) => s.dismiss)

  return (
    // role="status" is an aria-live region: screen readers read new toasts aloud.
    // It is always in the DOM, because live regions added later are often missed.
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-28 z-55 flex flex-col items-center gap-2 px-4 lg:bottom-14"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="animate-sheet pointer-events-auto flex w-full max-w-md items-center gap-3 border-2 border-ink bg-paper py-1.5 pr-1.5 pl-4 text-sm font-bold shadow-hard"
        >
          <p className="flex-1 py-2">{t.message}</p>
          {t.action && (
            <button
              type="button"
              onClick={() => {
                t.action?.onClick()
                dismiss(t.id)
              }}
              className="btn shrink-0 bg-tomato"
            >
              {t.action.label}
            </button>
          )}
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            aria-label="Dismiss message"
            className="grid size-11 shrink-0 place-items-center text-lg"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}
