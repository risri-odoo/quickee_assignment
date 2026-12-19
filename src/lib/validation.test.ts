import { describe, expect, it } from 'vitest'
import {
  detectCardBrand,
  formatCardNumber,
  formatExpiryInput,
  passesLuhn,
  validateCardNumber,
  validateCvv,
  validateExpiry,
  validatePhone,
  validatePincode,
  validateUpiId,
} from './validation'

// Builds a Luhn-valid 16-digit number from a 15-digit start, for brand tests.
function withCheckDigit(first15: string): string {
  for (let d = 0; d <= 9; d++) {
    if (passesLuhn(first15 + d)) return first15 + d
  }
  throw new Error('unreachable')
}

describe('detectCardBrand', () => {
  it('detects Visa from a leading 4', () => {
    expect(detectCardBrand('4242424242424242')).toBe('visa')
  })

  it('detects Mastercard 51–55 and 2221–2720', () => {
    for (const start of ['51', '53', '55'])
      expect(detectCardBrand(`${start}00000000000000`)).toBe('mastercard')
    expect(detectCardBrand('2221000000000000')).toBe('mastercard')
    expect(detectCardBrand('2720990000000000')).toBe('mastercard')
  })

  it('does not treat the edges just outside those ranges as Mastercard', () => {
    expect(detectCardBrand('5000000000000000')).not.toBe('mastercard')
    expect(detectCardBrand('5600000000000000')).not.toBe('mastercard')
    expect(detectCardBrand('2220990000000000')).toBeNull()
    expect(detectCardBrand('2721000000000000')).toBeNull()
  })

  it('detects RuPay from 60, 65, 81, 82 and 508', () => {
    for (const start of ['60', '65', '81', '82', '508']) {
      expect(detectCardBrand(`${start}${'0'.repeat(16 - start.length)}`)).toBe('rupay')
    }
  })

  it('returns null for other cards (e.g. Amex 34/37) and empty input', () => {
    expect(detectCardBrand('341111111111111')).toBeNull()
    expect(detectCardBrand('')).toBeNull()
  })
})

describe('passesLuhn', () => {
  it('accepts well-known test numbers', () => {
    expect(passesLuhn('4242424242424242')).toBe(true)
    expect(passesLuhn('5555555555554444')).toBe(true)
  })

  it('rejects a single-digit typo and empty input', () => {
    expect(passesLuhn('4242424242424241')).toBe(false)
    expect(passesLuhn('')).toBe(false)
  })
})

describe('validateCardNumber', () => {
  it('accepts valid Visa, Mastercard and RuPay numbers', () => {
    expect(validateCardNumber('4242424242424242')).toBe('')
    expect(validateCardNumber(withCheckDigit('222100000000000'))).toBe('')
    expect(validateCardNumber(withCheckDigit('652100000000000'))).toBe('')
  })

  it('explains what is wrong', () => {
    expect(validateCardNumber('')).toBe('Enter your card number')
    expect(validateCardNumber('424242')).toBe('Card number must be 16 digits')
    expect(validateCardNumber(withCheckDigit('341111111111111'))).toBe(
      'We accept Visa, Mastercard and RuPay',
    )
    expect(validateCardNumber('4242424242424241')).toMatch(/doesn't look right/)
  })

  it('groups digits in fours for display', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242')
    expect(formatCardNumber('424242')).toBe('4242 42')
  })
})

describe('validateExpiry', () => {
  const now = new Date('2026-12-20T12:00:00')

  it('accepts this month and later', () => {
    expect(validateExpiry('12/26', now)).toBe('')
    expect(validateExpiry('01/27', now)).toBe('')
  })

  it('rejects past months, bad months and bad formats', () => {
    expect(validateExpiry('11/26', now)).toBe('This card has expired')
    expect(validateExpiry('12/25', now)).toBe('This card has expired')
    expect(validateExpiry('00/27', now)).toBe('Month must be between 01 and 12')
    expect(validateExpiry('13/27', now)).toBe('Month must be between 01 and 12')
    expect(validateExpiry('1/27', now)).toBe('Use the format MM/YY')
    expect(validateExpiry('', now)).toBe('Enter the expiry date')
  })

  it('adds the slash and drops non-digits while typing', () => {
    expect(formatExpiryInput('1')).toBe('1')
    expect(formatExpiryInput('122')).toBe('12/2')
    expect(formatExpiryInput('12a26')).toBe('12/26')
    expect(formatExpiryInput('122699')).toBe('12/26')
  })
})

describe('validateCvv', () => {
  it('needs exactly 3 digits', () => {
    expect(validateCvv('123')).toBe('')
    expect(validateCvv('12')).not.toBe('')
    expect(validateCvv('12a')).not.toBe('')
  })
})

describe('validateUpiId', () => {
  it('accepts name@bank style IDs', () => {
    for (const id of ['name@okaxis', 'name.surname-1_x@ybl', 'fail@upi', ' ab@paytm ']) {
      expect(validateUpiId(id)).toBe('')
    }
  })

  it('rejects malformed IDs', () => {
    for (const id of ['', 'a@ok', 'n@okaxis', 'name@ok1', 'no-at-sign', 'name@a']) {
      expect(validateUpiId(id)).not.toBe('')
    }
  })
})

describe('address fields', () => {
  it('phone: 10 digits starting 6–9', () => {
    expect(validatePhone('9876543210')).toBe('')
    expect(validatePhone('6000000000')).toBe('')
    expect(validatePhone('5876543210')).not.toBe('')
    expect(validatePhone('987654321')).not.toBe('')
  })

  it('pincode: 6 digits, not starting with 0', () => {
    expect(validatePincode('560038')).toBe('')
    expect(validatePincode('060038')).not.toBe('')
    expect(validatePincode('56003')).not.toBe('')
  })
})
