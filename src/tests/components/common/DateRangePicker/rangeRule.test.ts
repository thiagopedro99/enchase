import { describe, expect, it } from 'vitest'

import { applyDate, normalizeRange, sameRange } from '@components/common/DateRangePicker/rangeRule.ts'

describe('applyDate', () => {
  it('starts a range with the date when there is no date', () => {
    expect(applyDate({ start: null, end: null }, '2026-10-15')).toEqual({ start: '2026-10-15', end: null })
  })

  it('starts a range with the date when both dates are already chosen, dropping the end', () => {
    expect(applyDate({ start: '2026-10-10', end: '2026-10-20' }, '2026-10-25')).toEqual({ start: '2026-10-25', end: null })
    expect(applyDate({ start: '2026-10-10', end: '2026-10-20' }, '2026-10-12')).toEqual({ start: '2026-10-12', end: null })
    expect(applyDate({ start: '2026-10-10', end: '2026-10-20' }, '2026-10-05')).toEqual({ start: '2026-10-05', end: null })
  })

  it('closes the range with a date that is later than the start, and with the same day', () => {
    expect(applyDate({ start: '2026-10-10', end: null }, '2026-10-20')).toEqual({ start: '2026-10-10', end: '2026-10-20' })
    expect(applyDate({ start: '2026-10-10', end: null }, '2026-10-10')).toEqual({ start: '2026-10-10', end: '2026-10-10' })
  })

  it('makes a date that is earlier than the start the new start, with no end', () => {
    expect(applyDate({ start: '2026-10-10', end: null }, '2026-10-09')).toEqual({ start: '2026-10-09', end: null })
  })

  it('orders across months and years', () => {
    expect(applyDate({ start: '2026-12-31', end: null }, '2027-01-01')).toEqual({ start: '2026-12-31', end: '2027-01-01' })
    expect(applyDate({ start: '2027-01-01', end: null }, '2026-12-31')).toEqual({ start: '2026-12-31', end: null })
  })

  it('always gives a range in order', () => {
    const dates = ['2026-01-31', '2026-02-01', '2026-10-15', '2026-10-15', '2027-03-09']
    const results = dates.flatMap((first) => dates.map((second) => applyDate(applyDate({ start: null, end: null }, first), second)))

    for (const { start, end } of results) expect(end === null || (start as string) <= end).toBe(true)
  })
})

describe('normalizeRange', () => {
  it('keeps a range that is in order, in the ISO form', () => {
    expect(normalizeRange({ start: '2026-10-10', end: '2026-10-20' })).toEqual({ start: '2026-10-10', end: '2026-10-20' })
    expect(normalizeRange({ start: '2026-10-10', end: '2026-10-10' })).toEqual({ start: '2026-10-10', end: '2026-10-10' })
  })

  it('puts a range that is out of order in order', () => {
    expect(normalizeRange({ start: '2026-10-20', end: '2026-10-10' })).toEqual({ start: '2026-10-10', end: '2026-10-20' })
  })

  it('reads a lone end as the start', () => {
    expect(normalizeRange({ start: null, end: '2026-10-10' })).toEqual({ start: '2026-10-10', end: null })
  })

  it('is empty for no range, for nulls and for texts that are not dates', () => {
    const none = { start: null, end: null }

    expect(normalizeRange(undefined)).toEqual(none)
    expect(normalizeRange(null)).toEqual(none)
    expect(normalizeRange(none)).toEqual(none)
    expect(normalizeRange({ start: 'later', end: '2026-02-30' })).toEqual(none)
  })

  it('drops an end that is not a date and keeps the start', () => {
    expect(normalizeRange({ start: '2026-10-10', end: 'never' })).toEqual({ start: '2026-10-10', end: null })
  })
})

describe('sameRange', () => {
  it('compares both ends', () => {
    expect(sameRange({ start: '2026-10-10', end: null }, { start: '2026-10-10', end: null })).toBe(true)
    expect(sameRange({ start: '2026-10-10', end: null }, { start: '2026-10-10', end: '2026-10-10' })).toBe(false)
    expect(sameRange({ start: null, end: null }, { start: '2026-10-10', end: null })).toBe(false)
  })
})
