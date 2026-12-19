import { useId, useMemo, useState } from 'react'
import { BANKS, getBankById, POPULAR_BANK_IDS } from '../../data/banks'
import type { PaymentDetails } from '../../lib/payment'
import { ChoiceChip } from './ChoiceChip'

type Props = {
  value: PaymentDetails['netbanking']
  onChange: (value: PaymentDetails['netbanking']) => void
}

export function NetBankingPanel({ value, onChange }: Props) {
  const [query, setQuery] = useState('')
  const searchId = useId()
  const selected = value.bankId ? getBankById(value.bankId) : undefined

  // Case-insensitive match on the full or short name ("hdfc", "state bank").
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    return BANKS.filter(
      (b) => !q || b.name.toLowerCase().includes(q) || b.short.toLowerCase().includes(q),
    )
  }, [query])

  const pick = (bankId: string) => onChange({ bankId })

  return (
    <div className="flex flex-col gap-4">
      {/* Two separate radio groups (different names) that set the same value. One shared
          name would put two radios with the same value in one group, which browsers reject. */}
      <fieldset>
        <legend className="mb-2 text-xs font-bold tracking-wider uppercase">Popular banks</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {POPULAR_BANK_IDS.map((id) => {
            const bank = getBankById(id)!
            return (
              <ChoiceChip
                key={id}
                name="bank-popular"
                value={id}
                checked={value.bankId === id}
                onChange={() => pick(id)}
                className="justify-center"
              >
                {bank.short}
              </ChoiceChip>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs font-bold tracking-wider uppercase">All banks</legend>
        <label htmlFor={searchId} className="sr-only">
          Search banks
        </label>
        <input
          id={searchId}
          type="search"
          placeholder="Search banks"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mb-2 min-h-11 w-full border-2 border-ink bg-paper px-3 font-medium shadow-hard-sm placeholder:text-muted"
        />
        {matches.length === 0 ? (
          <p className="text-sm text-muted">No bank matches “{query}”.</p>
        ) : (
          <div className="max-h-56 overflow-y-auto border-2 border-ink bg-paper">
            {matches.map((bank) => (
              <label
                key={bank.id}
                className="flex min-h-11 cursor-pointer items-center gap-3 border-b border-ink/15 px-3 text-sm last:border-b-0 has-checked:bg-cream has-checked:font-bold"
              >
                <input
                  type="radio"
                  name="bank-all"
                  value={bank.id}
                  checked={value.bankId === bank.id}
                  onChange={() => pick(bank.id)}
                  className="size-4 accent-ink"
                />
                {bank.name}
              </label>
            ))}
          </div>
        )}
      </fieldset>

      {/* aria-live: the choice is announced whichever list it was made in. */}
      <p aria-live="polite" className="text-sm">
        {selected ? (
          <>
            Paying with <strong>{selected.name}</strong>
          </>
        ) : (
          'No bank selected yet'
        )}
      </p>
    </div>
  )
}
