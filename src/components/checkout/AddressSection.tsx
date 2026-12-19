import { useRef, useState } from 'react'
import { formatPhone, type Address } from '../../data/addresses'
import { useAddresses, useCheckoutStore, useSelectedAddress } from '../../store/checkoutStore'
import { showToast } from '../../store/toastStore'
import { AddressForm } from './AddressForm'

type Mode = 'view' | 'choose' | 'add'

export function AddressSection() {
  const addresses = useAddresses()
  const selected = useSelectedAddress()
  const selectAddress = useCheckoutStore((s) => s.selectAddress)
  const addAddress = useCheckoutStore((s) => s.addAddress)
  const [mode, setMode] = useState<Mode>('view')
  const changeRef = useRef<HTMLButtonElement>(null)

  // Back to the summary card, with focus on its "Change" button.
  const backToView = () => {
    setMode('view')
    requestAnimationFrame(() => changeRef.current?.focus())
  }

  return (
    <section
      aria-labelledby="address-title"
      className="border-2 border-ink bg-paper p-4 shadow-hard"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="address-title" className="font-display text-lg uppercase">
          1. Deliver to
        </h2>
        {mode === 'view' && (
          <button
            ref={changeRef}
            type="button"
            onClick={() => setMode('choose')}
            className="min-h-11 px-1 text-sm font-bold uppercase underline decoration-2 underline-offset-4"
            aria-label="Change delivery address"
          >
            Change
          </button>
        )}
      </div>

      {mode === 'view' && <AddressCard address={selected} />}

      {mode === 'choose' && (
        <fieldset>
          <legend className="sr-only">Choose a delivery address</legend>
          <div className="flex flex-col gap-2">
            {addresses.map((a) => (
              <label
                key={a.id}
                className="flex cursor-pointer gap-3 border-2 border-ink bg-cream p-3 has-checked:bg-paper has-checked:shadow-hard-sm has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
              >
                <input
                  type="radio"
                  name="address"
                  value={a.id}
                  checked={a.id === selected.id}
                  // Selecting only selects: arrow keys fire onChange on every press,
                  // so closing the list here would stop keyboard users browsing it.
                  onChange={() => selectAddress(a.id)}
                  className="mt-1 size-5 shrink-0 accent-ink"
                />
                <AddressCard address={a} />
              </label>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" onClick={backToView} className="btn bg-tomato">
              Deliver here
            </button>
            <button type="button" onClick={() => setMode('add')} className="btn bg-paper">
              + Add new address
            </button>
          </div>
        </fieldset>
      )}

      {mode === 'add' && (
        <AddressForm
          onCancel={() => setMode('choose')}
          onSave={(address) => {
            addAddress(address) // saved to localStorage and selected
            showToast('Address saved')
            backToView()
          }}
        />
      )}
    </section>
  )
}

function AddressCard({ address }: { address: Address }) {
  return (
    <div className="min-w-0 text-sm">
      <p className="flex flex-wrap items-center gap-2 font-bold">
        {address.name}
        <span className="border-2 border-ink px-1.5 text-xs uppercase">{address.label}</span>
      </p>
      <p className="mt-1">{address.line}</p>
      <p>
        {address.city}, {address.state} {address.pincode}
      </p>
      <p className="mt-1 text-muted">Phone: {formatPhone(address.phone)}</p>
    </div>
  )
}
