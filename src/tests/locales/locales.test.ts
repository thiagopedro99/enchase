import { describe, expect, it } from 'vitest'

import { tableColumnResizeEn } from '@components/common/TableColumnResize/locales.ts'
import { dateRangePickerEn } from '@components/common/DateRangePicker/locales.ts'
import { defaultUIConfig } from '@components/uiProvider/defaultData.ts'
import { fileUploadEn } from '@components/common/FileUpload/locales.ts'
import { codeBlockEn } from '@components/common/CodeBlock/locales.ts'
import { stepperEn } from '@components/common/Stepper/locales.ts'
import { boardEn } from '@components/common/Board/locales.ts'
import { en, ptBR } from '@locales/index.ts'

type Texts = Record<string, unknown>

const pieces: Record<string, Texts> = { board: boardEn, codeBlock: codeBlockEn, dateRangePicker: dateRangePickerEn, fileUpload: fileUploadEn, stepper: stepperEn, tableColumnResize: tableColumnResizeEn }

const defaultSample = ['Card', 2, 5, 'Column']

const samples: Record<string, unknown[][]> = {
  boardCardCount: [[1], [3]],
  added: [[['a.txt']], [['a.txt', 'b.txt']]],
  rejectedSize: [['a.txt', '2 MB']],
  rejectedCount: [['a.txt', 1], ['a.txt', 3]]
}

const textsOf = (texts: Texts) =>
  Object.entries(texts).flatMap(([key, value]) => {
    if (typeof value !== 'function') return [[key, value]]

    return (samples[key] ?? [defaultSample]).map((args) => [`${key}(${JSON.stringify(args)})`, (value as (...given: unknown[]) => unknown)(...args)])
  })

describe('locales', () => {
  it('has the same message keys in every locale', () => {
    expect(Object.keys(ptBR.messages).sort()).toEqual(Object.keys(en.messages).sort())
  })

  it('has no empty message', () => {
    for (const locale of [en, ptBR]) {
      for (const [key, value] of Object.entries(locale.messages)) {
        expect((value ?? '').trim(), `${locale.locale}.${key}`).not.toBe('')
      }
    }
  })

  it('defines the pagination, number input, tag, table selection, table detail rows and combobox texts in every locale, which are optional in the type', () => {
    for (const locale of [en, ptBR]) {
      for (const key of ['pagination', 'previousPage', 'nextPage', 'increaseValue', 'decreaseValue', 'removeTag', 'selectRow', 'selectAllRows', 'expandRow', 'collapseRow', 'rowDetails', 'noResults', 'showOptions', 'previousMonth', 'nextMonth', 'openCalendar', 'chooseDate'] as const) expect(locale.messages[key], `${locale.locale}.${key}`).toBeTruthy()
    }
  })

  it('fills every text of every experimental piece in the locales of the library', () => {
    for (const locale of [en, ptBR]) {
      expect(Object.keys(locale.experimental ?? {}).sort(), locale.locale).toEqual(Object.keys(pieces).sort())

      for (const [piece, texts] of Object.entries(pieces)) {
        const section = (locale.experimental as Record<string, Texts | undefined> | undefined)?.[piece]

        expect(Object.keys(section ?? {}).sort(), `${locale.locale}.experimental.${piece}`).toEqual(Object.keys(texts).sort())
      }
    }
  })

  it('has no empty text in the experimental sections', () => {
    for (const locale of [en, ptBR]) {
      for (const [piece, section] of Object.entries(locale.experimental as Record<string, Texts>)) {
        for (const [key, value] of textsOf(section)) expect(String(value).trim(), `${locale.locale}.experimental.${piece}.${key}`).not.toBe('')
      }
    }
  })

  it('writes in the English locale the same texts that each experimental piece keeps as its fallback', () => {
    for (const [piece, texts] of Object.entries(pieces)) {
      expect(textsOf((en.experimental as Record<string, Texts>)[piece]), piece).toEqual(textsOf(texts))
    }
  })

  it('translates every experimental text in the Portuguese locale', () => {
    for (const [piece, texts] of Object.entries(pieces)) {
      const portuguese = textsOf((ptBR.experimental as Record<string, Texts>)[piece])

      for (const [index, [key, value]] of textsOf(texts).entries()) expect(portuguese[index]?.[1], `${piece}.${key}`).not.toBe(value)
    }
  })

  it('gives the provider the same defaults as the English locale', () => {
    expect(defaultUIConfig.labels).toBe(en.messages)
    expect(defaultUIConfig.dir).toBe(en.dir)
    expect(defaultUIConfig.locale).toBe(en.locale)
    expect(defaultUIConfig.experimental).toBeUndefined()
  })

  it('declares a language tag and a direction', () => {
    expect(en).toMatchObject({ locale: 'en', dir: 'ltr' })
    expect(ptBR).toMatchObject({ locale: 'pt-BR', dir: 'ltr' })
  })
})
