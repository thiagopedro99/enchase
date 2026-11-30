import { describe, expect, it } from 'vitest'

import { formatSize } from '@components/common/FileUpload/formatSize.ts'

const plain = (text: string) => text.replace(/\s/g, ' ')

describe('formatSize', () => {
  it('writes bytes, kilobytes, megabytes and gigabytes with the unit of a thousand', () => {
    expect(plain(formatSize(0, 'en'))).toBe('0 B')
    expect(plain(formatSize(999, 'en'))).toBe('999 B')
    expect(plain(formatSize(1000, 'en'))).toBe('1 kB')
    expect(plain(formatSize(1536, 'en'))).toBe('1.5 kB')
    expect(plain(formatSize(12_345, 'en'))).toBe('12 kB')
    expect(plain(formatSize(2_500_000, 'en'))).toBe('2.5 MB')
    expect(plain(formatSize(3_000_000_000, 'en'))).toBe('3 GB')
    expect(plain(formatSize(5_000_000_000_000, 'en'))).toBe('5,000 GB')
  })

  it('moves to the next unit before a number would round to a thousand', () => {
    expect(plain(formatSize(999_499, 'en'))).toBe('999 kB')
    expect(plain(formatSize(999_500, 'en'))).toBe('1 MB')
    expect(plain(formatSize(999.6, 'en'))).toBe('1 kB')
  })

  it('writes the number the way of the language, with a space that does not break', () => {
    expect(plain(formatSize(1536, 'pt-BR'))).toBe('1,5 kB')
    expect(plain(formatSize(1536, 'de'))).toBe('1,5 kB')
    expect(formatSize(1536, 'pt-BR')).toContain(String.fromCharCode(160))
  })

  it('falls back to English for a tag that does not exist and never goes below zero', () => {
    expect(plain(formatSize(1536, 'not a locale'))).toBe('1.5 kB')
    expect(plain(formatSize(-5, 'en'))).toBe('0 B')
  })
})
