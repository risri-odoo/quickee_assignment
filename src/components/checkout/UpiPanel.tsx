import { FAILING_UPI_ID, UPI_APPS, type PaymentDetails } from '../../lib/payment'
import { useTouched } from '../../lib/useTouched'
import { validateUpiId } from '../../lib/validation'
import { TextField } from '../TextField'
import { ChoiceChip } from './ChoiceChip'

type Props = {
  value: PaymentDetails['upi']
  onChange: (value: PaymentDetails['upi']) => void
}

export function UpiPanel({ value, onChange }: Props) {
  const { touch, shown } = useTouched()

  return (
    <div className="flex flex-col gap-4">
      <fieldset>
        <legend className="mb-2 text-xs font-bold tracking-wider uppercase">Pay with an app</legend>
        <div className="grid grid-cols-3 gap-2">
          {UPI_APPS.map((app) => (
            <ChoiceChip
              key={app.id}
              name="upi-app"
              value={app.id}
              checked={value.app === app.id}
              // Picking an app clears a typed ID: one way to pay at a time.
              onChange={() => onChange({ app: app.id, upiId: '' })}
              className="justify-center text-center"
            >
              {app.name}
            </ChoiceChip>
          ))}
        </div>
      </fieldset>

      <div className="flex items-center gap-3 text-xs font-bold tracking-widest text-muted uppercase">
        <span className="h-0.5 flex-1 bg-ink/20" /> or <span className="h-0.5 flex-1 bg-ink/20" />
      </div>

      <div>
        <TextField
          label="UPI ID"
          placeholder="name@okaxis"
          inputMode="email"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={value.upiId}
          // Typing an ID clears the picked app.
          onChange={(upiId) => onChange({ app: null, upiId })}
          onBlur={() => touch('upiId')}
          error={value.app ? '' : shown('upiId', validateUpiId(value.upiId))}
        />
        <p className="mt-1.5 text-xs text-muted">
          Demo tip: <span className="font-mono">{FAILING_UPI_ID}</span> shows a failed payment.
        </p>
      </div>
    </div>
  )
}
