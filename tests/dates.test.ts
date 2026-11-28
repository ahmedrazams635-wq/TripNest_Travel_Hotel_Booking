import { describe, expect, it } from 'vitest'
import { addDays, defaultStay, nightsBetween, parseISODate, stayNights, todayISO, validateStayDates } from '../app/utils/dates'

describe('dates', () => {
  it('counts nights across month and year boundaries', () => {
    expect(nightsBetween('2026-12-30', '2027-01-02')).toBe(3)
    expect(nightsBetween('2028-02-28', '2028-03-01')).toBe(2) // leap year
    expect(nightsBetween('2026-05-10', '2026-05-10')).toBe(0)
    expect(nightsBetween('2026-05-10', '2026-05-08')).toBe(0)
  })

  it('rejects malformed and overflowing dates', () => {
    expect(parseISODate('2026-02-31')).toBeNull()
    expect(parseISODate('26-1-1')).toBeNull()
    expect(parseISODate('2026-02-28')).not.toBeNull()
  })

  it('adds days and lists every night of a stay', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
    expect(stayNights('2026-03-01', '2026-03-04')).toEqual(['2026-03-01', '2026-03-02', '2026-03-03'])
  })

  it('validates stays', () => {
    const today = '2026-11-18'
    expect(validateStayDates('2026-12-01', '2026-12-05', today).valid).toBe(true)
    expect(validateStayDates('2026-11-10', '2026-11-12', today).error).toMatch(/past/)
    expect(validateStayDates('2026-12-05', '2026-12-05', today).error).toMatch(/after check-in/)
    expect(validateStayDates('2026-12-01', '2027-01-15', today).error).toMatch(/30 nights/)
    expect(validateStayDates('', '', today).valid).toBe(false)
  })

  it('defaults to a 3-night stay two weeks out', () => {
    expect(defaultStay('2026-11-18')).toEqual({ checkIn: '2026-12-02', checkOut: '2026-12-05' })
    expect(todayISO(new Date('2026-11-18T23:30:00Z'))).toBe('2026-11-18')
  })
})
