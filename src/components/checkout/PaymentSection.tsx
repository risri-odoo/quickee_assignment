import { useId, type ComponentType } from 'react'
import { formatINR } from '../../lib/format'
import {
  COD_LIMIT,
  PAYMENT_METHOD_NAMES,
  type PaymentDetails,
  type PaymentMethod,
} from '../../lib/payment'
import { CardPanel } from './CardPanel'
import { ChoiceChip } from './ChoiceChip'
import { NetBankingPanel } from './NetBankingPanel'
import { UpiPanel } from './UpiPanel'
import { BankIcon, BoltIcon, CardIcon, CashIcon } from '../icons'

type Props = {
  method: PaymentMethod
  onMethodChange: (method: PaymentMethod) => void
  details: PaymentDetails
  onDetailsChange: (details: PaymentDetails) => void
  payable: number
  codAvailable: boolean
  now: Date
}

const METHODS: { id: PaymentMethod; Icon: ComponentType }[] = [
  { id: 'upi', Icon: BoltIcon },
  { id: 'card', Icon: CardIcon },
  { id: 'netbanking', Icon: BankIcon },
  { id: 'cod', Icon: CashIcon },
]

/**
 * The method picker is a native radio group (arrow keys move between methods),
 * and the chosen method's panel appears right after it, so Tab goes from the
 * method straight into its fields.
 */
export function PaymentSection(props: Props) {
  const { method, details, onDetailsChange, payable, codAvailable, now } = props
  const codReasonId = useId()

  return (
    <section
      aria-labelledby="payment-title"
      className="border-2 border-ink bg-paper p-4 shadow-hard"
    >
      <h2 id="payment-title" className="mb-3 t-section">
        2. Pay with
      </h2>

      <fieldset>
        <legend className="sr-only">Payment method</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {METHODS.map(({ id, Icon }) => {
            const disabled = id === 'cod' && !codAvailable
            return (
              <ChoiceChip
                key={id}
                name="payment-method"
                value={id}
                checked={method === id}
                onChange={() => props.onMethodChange(id)}
                disabled={disabled}
                describedBy={disabled ? codReasonId : undefined}
                className="flex-col justify-center py-3 text-center"
              >
                <Icon />
                {PAYMENT_METHOD_NAMES[id]}
              </ChoiceChip>
            )
          })}
        </div>
        {!codAvailable && (
          <p id={codReasonId} className="mt-2 text-sm text-muted">
            Cash on delivery is only available on orders below {formatINR(COD_LIMIT)}.
          </p>
        )}
      </fieldset>

      <div className="mt-5 border-t-2 border-dashed border-ink pt-5">
        {method === 'upi' && (
          <UpiPanel value={details.upi} onChange={(upi) => onDetailsChange({ ...details, upi })} />
        )}
        {method === 'card' && (
          <CardPanel
            value={details.card}
            onChange={(card) => onDetailsChange({ ...details, card })}
            now={now}
          />
        )}
        {method === 'netbanking' && (
          <NetBankingPanel
            value={details.netbanking}
            onChange={(netbanking) => onDetailsChange({ ...details, netbanking })}
          />
        )}
        {method === 'cod' && (
          <p className="text-sm">
            Pay <strong>{formatINR(payable)}</strong> in cash or by UPI when your order arrives.
          </p>
        )}
      </div>
    </section>
  )
}
