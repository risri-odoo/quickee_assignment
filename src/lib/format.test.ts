import { describe, expect, it } from 'vitest'
import { formatDateTime, formatINR, formatShortDate, formatWeekdayDate } from './format'

describe('formatINR', () => {
  it('adds the rupee sign and no decimals', () => {
    expect(formatINR(0)).toBe('₹0')
    expect(formatINR(49)).toBe('₹49')
    expect(formatINR(999)).toBe('₹999')
  })

  it('uses Indian digit grouping (thousands, then lakhs)', () => {
    expect(formatINR(1299)).toBe('₹1,299')
    expect(formatINR(12499)).toBe('₹12,499')
    expect(formatINR(124999)).toBe('₹1,24,999')
    expect(formatINR(10000000)).toBe('₹1,00,00,000')
  })
})

describe('dates', () => {
  it('formats a short date without shifting the day', () => {
    expect(formatShortDate('2026-12-12')).toBe('12 Dec')
  })

  it('formats date and time the Indian way', () => {
    const value = formatDateTime(new Date('2026-12-20T18:42:00'))
    expect(value).toMatch(/^20 Dec 2026, 6:42\spm$/i)
  })

  it('formats a weekday date', () => {
    expect(formatWeekdayDate(new Date('2026-12-24T10:00:00'))).toBe('Thu, 24 Dec')
  })
})
