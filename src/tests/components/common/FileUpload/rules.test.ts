import { describe, expect, it } from 'vitest'

import { matchesAccept, sameFile, sameFiles, screenFiles } from '@components/common/FileUpload/rules.ts'

const file = (name: string, type = '', size = 1, lastModified = 1) => new File([new Uint8Array(size)], name, { type, lastModified })

const rules = { accept: undefined, multiple: true, maxSize: undefined, maxFiles: undefined }

describe('matchesAccept', () => {
  it('takes any file when there is no accept or it is empty', () => {
    expect(matchesAccept(file('a.bin'), undefined)).toBe(true)
    expect(matchesAccept(file('a.bin'), '')).toBe(true)
    expect(matchesAccept(file('a.bin'), ' , ')).toBe(true)
  })

  it('matches an extension by the end of the name, whatever the case', () => {
    expect(matchesAccept(file('A.PDF'), '.pdf')).toBe(true)
    expect(matchesAccept(file('a.pdf'), '.PDF')).toBe(true)
    expect(matchesAccept(file('a.pdf.exe'), '.pdf')).toBe(false)
    expect(matchesAccept(file('pdf'), '.pdf')).toBe(false)
  })

  it('matches a MIME type exactly and a wildcard by its family', () => {
    expect(matchesAccept(file('a', 'application/pdf'), 'application/pdf')).toBe(true)
    expect(matchesAccept(file('a', 'application/json'), 'application/pdf')).toBe(false)
    expect(matchesAccept(file('a', 'image/png'), 'image/*')).toBe(true)
    expect(matchesAccept(file('a', 'image/svg+xml'), 'image/*')).toBe(true)
    expect(matchesAccept(file('a', 'video/mp4'), 'image/*')).toBe(false)
    expect(matchesAccept(file('a', 'imagery/png'), 'image/*')).toBe(false)
  })

  it('does not match a file without a type against a MIME type, but still by extension', () => {
    expect(matchesAccept(file('a.png'), 'image/*')).toBe(false)
    expect(matchesAccept(file('a.png'), 'image/*, .png')).toBe(true)
  })

  it('takes a file that matches any token of the list', () => {
    expect(matchesAccept(file('a.pdf'), 'image/*, .pdf, text/plain')).toBe(true)
    expect(matchesAccept(file('a.txt', 'text/plain'), ' image/* , .pdf , text/plain ')).toBe(true)
    expect(matchesAccept(file('a.zip'), 'image/*, .pdf')).toBe(false)
  })
})

describe('sameFile and sameFiles', () => {
  it('knows a file by its object and by its name, size, type and date', () => {
    const first = file('a.txt', 'text/plain', 3, 10)

    expect(sameFile(first, first)).toBe(true)
    expect(sameFile(first, file('a.txt', 'text/plain', 3, 10))).toBe(true)
    expect(sameFile(first, file('b.txt', 'text/plain', 3, 10))).toBe(false)
    expect(sameFile(first, file('a.txt', 'text/plain', 4, 10))).toBe(false)
    expect(sameFile(first, file('a.txt', 'text/html', 3, 10))).toBe(false)
    expect(sameFile(first, file('a.txt', 'text/plain', 3, 11))).toBe(false)
  })

  it('compares lists by the objects in order', () => {
    const first = file('a')
    const second = file('b')

    expect(sameFiles([first, second], [first, second])).toBe(true)
    expect(sameFiles([first, second], [second, first])).toBe(false)
    expect(sameFiles([first], [first, second])).toBe(false)
    expect(sameFiles([], [])).toBe(true)
  })
})

describe('screenFiles', () => {
  it('adds the files after the ones that are there when it is multiple', () => {
    const kept = file('kept')
    const fresh = file('fresh')
    const { next, added, rejections } = screenFiles([fresh], [kept], rules)

    expect(next).toEqual([kept, fresh])
    expect(added).toEqual([fresh])
    expect(rejections).toEqual([])
  })

  it('replaces the file when it is not multiple, and keeps the old one when nothing comes in', () => {
    const kept = file('kept')
    const current = [kept]
    const fresh = file('fresh')

    expect(screenFiles([fresh], current, { ...rules, multiple: false }).next).toEqual([fresh])

    const refused = screenFiles([file('x.bin', '', 1)], current, { ...rules, multiple: false, accept: '.png' })

    expect(refused.next).toBe(current)
  })

  it('refuses by type, then by size, then by count, in the order the files came', () => {
    const wrongType = file('a.txt', 'text/plain')
    const tooBig = file('b.png', 'image/png', 10)
    const first = file('c.png', 'image/png', 1)
    const second = file('d.png', 'image/png', 1)
    const { added, rejections } = screenFiles([wrongType, tooBig, first, second], [], { accept: 'image/*', multiple: true, maxSize: 5, maxFiles: 1 })

    expect(added).toEqual([first])
    expect(rejections).toEqual([
      { file: wrongType, reason: 'type' },
      { file: tooBig, reason: 'size' },
      { file: second, reason: 'count' }
    ])
  })

  it('counts the files that are already there against maxFiles, and never goes below zero room', () => {
    const kept = [file('a'), file('b'), file('c')]
    const fresh = file('d')
    const { added, rejections } = screenFiles([fresh], kept, { ...rules, maxFiles: 2 })

    expect(added).toEqual([])
    expect(rejections).toEqual([{ file: fresh, reason: 'count' }])
  })

  it('ignores maxFiles when it is not multiple, because one file is the limit', () => {
    const first = file('a')
    const second = file('b')
    const { added, rejections } = screenFiles([first, second], [], { ...rules, multiple: false, maxFiles: 5 })

    expect(added).toEqual([first])
    expect(rejections).toEqual([{ file: second, reason: 'count' }])
  })

  it('skips a file that is already there, or that comes twice, without refusing it', () => {
    const kept = file('a', 'text/plain', 1, 7)
    const { next, added, rejections } = screenFiles([file('a', 'text/plain', 1, 7), file('b'), file('b')], [kept], rules)

    expect(added).toHaveLength(1)
    expect(next).toHaveLength(2)
    expect(rejections).toEqual([])
  })
})
