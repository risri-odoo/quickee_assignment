import type { PaymentDetails } from '../../lib/payment'
import { useTouched } from '../../lib/useTouched'
import {
  detectCardBrand,
  formatCardNumber,
  formatExpiryInput,
  validateCardNumber,
  validateCvv,
  validateExpiry,
  validatePersonName,
} from '../../lib/validation'
import { TextField } from '../TextField'
import { CardBrandBadge } from './CardBrandBadge'

type Props = {
  value: PaymentDetails['card']
  onChange: (value: PaymentDetails['card']) => void
  now: Date
}

/**
 * Card fields. Values live only in the Checkout page's React state: they are never
 * put in a store or localStorage, and they vanish when the page is left.
 * autocomplete="cc-*" lets the browser's own saved cards fill them in.
 */
export function CardPanel({ value, onChange, now }: Props) {
  const { touch, shown } = useTouched()
  const set = (patch: Partial<PaymentDetails['card']>) => onChange({ ...value, ...patch })
  const brand = detectCardBrand(value.number)

  return (
    <div className="grid grid-cols-2 gap-3">
      <TextField
        className="col-span-2"
        label="Card number"
        inputMode="numeric"
        autoComplete="cc-number"
        placeholder="1234 5678 9012 3456"
        maxLength={19} // 16 digits + 3 spaces
        // Stored as digits only; shown grouped in fours.
        value={formatCardNumber(value.number)}
        onChange={(v) => set({ number: v.replace(/\D/g, '').slice(0, 16) })}
        onBlur={() => touch('number')}
        error={shown('number', validateCardNumber(value.number))}
        adornment={<CardBrandBadge brand={brand} />}
      />
      <TextField
        label="Expiry (MM/YY)"
        inputMode="numeric"
        autoComplete="cc-exp"
        placeholder="MM/YY"
        maxLength={5}
        value={value.expiry}
        onChange={(v) => set({ expiry: formatExpiryInput(v) })}
        onBlur={() => touch('expiry')}
        error={shown('expiry', validateExpiry(value.expiry, now))}
      />
      <TextField
        label="CVV"
        type="password" // masked, like on a real checkout
        inputMode="numeric"
        autoComplete="cc-csc"
        placeholder="•••"
        maxLength={3}
        value={value.cvv}
        onChange={(v) => set({ cvv: v.replace(/\D/g, '').slice(0, 3) })}
        onBlur={() => touch('cvv')}
        error={shown('cvv', validateCvv(value.cvv))}
      />
      <TextField
        className="col-span-2"
        label="Name on card"
        autoComplete="cc-name"
        autoCapitalize="characters"
        spellCheck={false}
        value={value.name}
        onChange={(name) => set({ name })}
        onBlur={() => touch('name')}
        error={shown('name', validatePersonName(value.name))}
      />
    </div>
  )
}
