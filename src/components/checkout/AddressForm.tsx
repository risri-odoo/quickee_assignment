import { useId, useRef, useState, type FormEvent } from 'react'
import { INDIAN_STATES, type Address } from '../../data/addresses'
import { useTouched } from '../../lib/useTouched'
import {
  validatePersonName,
  validatePhone,
  validatePincode,
  validateRequired,
} from '../../lib/validation'
import { TextField } from '../TextField'

type NewAddress = Omit<Address, 'id'>

type Props = {
  onSave: (address: NewAddress) => void
  onCancel: () => void
}

const EMPTY: NewAddress = {
  label: 'Other',
  name: '',
  phone: '',
  pincode: '',
  line: '',
  city: '',
  state: '',
}

// Field order matters: it's the order errors are checked in and focus moves to.
const FIELDS = ['name', 'phone', 'pincode', 'city', 'line', 'state'] as const

export function AddressForm({ onSave, onCancel }: Props) {
  const [address, setAddress] = useState<NewAddress>(EMPTY)
  const { touch, touchAll, shown } = useTouched()
  const formRef = useRef<HTMLFormElement>(null)
  const stateId = useId()

  const update = (field: keyof NewAddress, value: string) =>
    setAddress((a) => ({ ...a, [field]: value }))

  // All errors, worked out from the current values on every render.
  const errors: Record<(typeof FIELDS)[number], string> = {
    name: validatePersonName(address.name),
    phone: validatePhone(address.phone),
    pincode: validatePincode(address.pincode),
    line: validateRequired(address.line, 'house, street and area'),
    city: validateRequired(address.city, 'a city'),
    state: address.state ? '' : 'Choose a state',
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    const firstInvalid = FIELDS.find((f) => errors[f])
    if (firstInvalid) {
      touchAll([...FIELDS]) // show every error at once
      // Move focus to the first problem so keyboard users land on it.
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    onSave({
      ...address,
      name: address.name.trim(),
      line: address.line.trim(),
      city: address.city.trim(),
    })
  }

  return (
    // noValidate: we show our own messages on blur instead of the browser's popups.
    <form
      ref={formRef}
      onSubmit={save}
      noValidate
      aria-label="New address"
      className="grid gap-3 border-2 border-dashed border-ink bg-paper p-4 sm:grid-cols-2"
    >
      <TextField
        name="name"
        label="Full name"
        autoComplete="name"
        value={address.name}
        onChange={(v) => update('name', v)}
        onBlur={() => touch('name')}
        error={shown('name', errors.name)}
      />
      <TextField
        name="phone"
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        maxLength={10}
        placeholder="10 digits"
        value={address.phone}
        onChange={(v) => update('phone', v.replace(/\D/g, '').slice(0, 10))}
        onBlur={() => touch('phone')}
        error={shown('phone', errors.phone)}
      />
      <TextField
        name="pincode"
        label="Pincode"
        inputMode="numeric"
        autoComplete="postal-code"
        maxLength={6}
        value={address.pincode}
        onChange={(v) => update('pincode', v.replace(/\D/g, '').slice(0, 6))}
        onBlur={() => touch('pincode')}
        error={shown('pincode', errors.pincode)}
      />
      <TextField
        name="city"
        label="City"
        autoComplete="address-level2"
        value={address.city}
        onChange={(v) => update('city', v)}
        onBlur={() => touch('city')}
        error={shown('city', errors.city)}
      />
      <TextField
        name="line"
        label="House, street, area"
        autoComplete="address-line1"
        className="sm:col-span-2"
        value={address.line}
        onChange={(v) => update('line', v)}
        onBlur={() => touch('line')}
        error={shown('line', errors.line)}
      />

      <div className="flex flex-col gap-1 sm:col-span-2">
        <label htmlFor={stateId} className="text-xs font-bold tracking-wider uppercase">
          State
        </label>
        <select
          id={stateId}
          name="state"
          autoComplete="address-level1"
          value={address.state}
          onChange={(e) => update('state', e.target.value)}
          onBlur={() => touch('state')}
          aria-invalid={shown('state', errors.state) ? true : undefined}
          aria-describedby={shown('state', errors.state) ? `${stateId}-error` : undefined}
          className="min-h-11 border-2 border-ink bg-paper px-3 font-medium shadow-hard-sm aria-invalid:border-tomato"
        >
          <option value="">Choose a state</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {shown('state', errors.state) && (
          <p id={`${stateId}-error`} className="text-sm font-bold">
            ⚠ {errors.state}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button type="submit" className="btn bg-tomato">
          Save address
        </button>
        <button type="button" onClick={onCancel} className="btn bg-paper">
          Cancel
        </button>
      </div>
    </form>
  )
}
