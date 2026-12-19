import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  EMPTY_PAYMENT_DETAILS,
  isCodAvailable,
  mockPay,
  paymentLabel,
  paymentProblem,
  type PaymentDetails,
} from './payment'

const NOW = new Date('2026-12-20T12:00:00')
const withUpi = (upi: Partial<PaymentDetails['upi']>): PaymentDetails => ({
  ...EMPTY_PAYMENT_DETAILS,
  upi: { ...EMPTY_PAYMENT_DETAILS.upi, ...upi },
})

describe('cash on delivery limit', () => {
  it('is available at ₹4,999 and not at ₹5,000', () => {
    expect(isCodAvailable(4999)).toBe(true)
    expect(isCodAvailable(5000)).toBe(false)
    expect(isCodAvailable(5001)).toBe(false)
  })

  it('blocks paying by COD at the limit', () => {
    expect(paymentProblem('cod', EMPTY_PAYMENT_DETAILS, 4999, NOW)).toBeNull()
    expect(paymentProblem('cod', EMPTY_PAYMENT_DETAILS, 5000, NOW)).not.toBeNull()
  })
})

describe('paymentProblem', () => {
  it('UPI is ready with an app or a valid ID', () => {
    expect(paymentProblem('upi', EMPTY_PAYMENT_DETAILS, 1000, NOW)).not.toBeNull()
    expect(paymentProblem('upi', withUpi({ app: 'gpay' }), 1000, NOW)).toBeNull()
    expect(paymentProblem('upi', withUpi({ upiId: 'name@okaxis' }), 1000, NOW)).toBeNull()
    expect(paymentProblem('upi', withUpi({ upiId: 'bad' }), 1000, NOW)).not.toBeNull()
  })

  it('card needs every field valid', () => {
    const card = { number: '4242424242424242', expiry: '12/26', cvv: '123', name: 'Ananya Rao' }
    const details = { ...EMPTY_PAYMENT_DETAILS, card }
    expect(paymentProblem('card', details, 1000, NOW)).toBeNull()
    expect(
      paymentProblem('card', { ...details, card: { ...card, cvv: '12' } }, 1000, NOW),
    ).not.toBeNull()
  })

  it('net banking needs a bank', () => {
    expect(paymentProblem('netbanking', EMPTY_PAYMENT_DETAILS, 1000, NOW)).not.toBeNull()
    expect(
      paymentProblem(
        'netbanking',
        { ...EMPTY_PAYMENT_DETAILS, netbanking: { bankId: 'sbi' } },
        1000,
        NOW,
      ),
    ).toBeNull()
  })
})

describe('paymentLabel', () => {
  it('shows only the last 4 card digits', () => {
    const details = {
      ...EMPTY_PAYMENT_DETAILS,
      card: { number: '4242424242424242', expiry: '', cvv: '', name: '' },
    }
    expect(paymentLabel('card', details)).toBe('Visa •••• 4242')
  })

  it('names the UPI app or ID, the bank, or COD', () => {
    expect(paymentLabel('upi', withUpi({ app: 'phonepe' }))).toBe('UPI · PhonePe')
    expect(paymentLabel('upi', withUpi({ upiId: ' name@okaxis ' }))).toBe('UPI · name@okaxis')
    expect(
      paymentLabel('netbanking', { ...EMPTY_PAYMENT_DETAILS, netbanking: { bankId: 'hdfc' } }),
    ).toBe('Net banking · HDFC Bank')
    expect(paymentLabel('cod', EMPTY_PAYMENT_DETAILS)).toBe('Cash on delivery')
  })
})

describe('mockPay', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('succeeds after about 2 seconds', async () => {
    vi.useFakeTimers()
    const result = mockPay('upi', withUpi({ upiId: 'name@okaxis' }))
    vi.advanceTimersByTime(2000)
    await expect(result).resolves.toBeUndefined()
  })

  it('fails for fail@upi (any case)', async () => {
    vi.useFakeTimers()
    const result = mockPay('upi', withUpi({ upiId: 'FAIL@upi' }))
    vi.advanceTimersByTime(2000)
    await expect(result).rejects.toThrow(/declined/)
  })
})
