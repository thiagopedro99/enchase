import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useTableColumnResize } from '@components/common/TableColumnResize/useTableColumnResize.tsx'
import { DateRangePicker } from '@components/common/DateRangePicker/index.tsx'
import { FileUpload } from '@components/common/FileUpload/index.tsx'
import { CodeBlock } from '@components/common/CodeBlock/index.tsx'
import { Stepper } from '@components/common/Stepper/index.tsx'
import { Table } from '@components/common/Table/index.tsx'
import { Board } from '@components/common/Board/index.tsx'
import UIProvider from '@components/uiProvider/index.tsx'
import { ptBR } from '@locales/ptBR.ts'
import { en } from '@locales/en.ts'

import type { ReactElement } from 'react'
import type { Locale } from '@locales/types.ts'

type Piece = keyof NonNullable<Locale['experimental']>

type Read = { key: string; english: string; portuguese: string }

type Probe = {
  piece: Piece
  render: (override?: string) => ReactElement
  reads: [Read] | [Read, Read]
}

type Card = { id: string; columnId: string; title: string }

const cards: Card[] = [{ id: '1', columnId: 'todo', title: 'Revisar' }]

const Resizable = ({ override }: { override?: string | undefined }) => {
  const resize = useTableColumnResize({ columns: [{ key: 'name', header: 'Nome' }], labels: override === undefined ? undefined : { resize: override } })

  return <Table caption="Pedidos" {...resize.tableProps} columns={resize.columns} rows={[{ name: 'Ana' }]} />
}

const probes: Probe[] = [
  {
    piece: 'board',
    render: (override) => <Board<Card> columns={[{ id: 'todo', title: 'A fazer' }]} items={cards} onMove={() => undefined} renderCard={(item) => <p>{item.title}</p>} getItemLabel={(item) => item.title} labels={override === undefined ? undefined : { board: override }} />,
    reads: [
      { key: 'board', english: 'Board', portuguese: 'Quadro' },
      { key: 'boardInstructions', english: 'Space picks up the card.', portuguese: 'Espaço pega o cartão.' }
    ]
  },
  {
    piece: 'codeBlock',
    render: (override) => <CodeBlock code="const a = 1" label="a.ts" labels={override === undefined ? undefined : { copy: override }} />,
    reads: [{ key: 'copy', english: 'Copy code', portuguese: 'Copiar código' }]
  },
  {
    piece: 'dateRangePicker',
    render: (override) => <DateRangePicker label="Period" labels={override === undefined ? undefined : { startDate: override }} />,
    reads: [
      { key: 'startDate', english: 'Start date', portuguese: 'Data inicial' },
      { key: 'endDate', english: 'End date', portuguese: 'Data final' }
    ]
  },
  {
    piece: 'fileUpload',
    render: (override) => <FileUpload label="Files" defaultValue={[new File(['x'], 'a.txt')]} labels={override === undefined ? undefined : { prompt: override }} />,
    reads: [
      { key: 'prompt', english: 'Drag files or click to choose', portuguese: 'Arraste arquivos ou clique para escolher' },
      { key: 'remove', english: 'Remove a.txt', portuguese: 'Remover a.txt' }
    ]
  },
  {
    piece: 'stepper',
    render: (override) => <Stepper steps={[{ value: 'a', label: 'Conta' }, { value: 'b', label: 'Perfil' }]} defaultValue="a" labels={override === undefined ? undefined : { steps: override }} />,
    reads: [
      { key: 'steps', english: 'Steps', portuguese: 'Etapas' },
      { key: 'upcoming', english: 'to do', portuguese: 'a fazer' }
    ]
  },
  {
    piece: 'tableColumnResize',
    render: (override) => <Resizable override={override} />,
    reads: [{ key: 'resize', english: 'Resize column', portuguese: 'Redimensionar coluna' }]
  }
]

const inProvider = (ui: ReactElement, locale?: Locale) => <UIProvider locale={locale}>{ui}</UIProvider>

const markup = () => document.body.innerHTML

describe.each(probes)('the texts of $piece', (probe) => {
  const [first, second] = probe.reads

  const speaks = (language: 'english' | 'portuguese') => {
    const other = language === 'english' ? 'portuguese' : 'english'

    for (const read of probe.reads) {
      expect(markup(), `${read.key} in ${language}`).toContain(read[language])
      expect(markup(), `${read.key} not in ${other}`).not.toContain(read[other])
    }
  }

  it('is English without a provider', () => {
    render(probe.render())

    speaks('english')
  })

  it('is English with a provider that has no locale', () => {
    render(inProvider(probe.render()))

    speaks('english')
  })

  it('is English with the English locale', () => {
    render(inProvider(probe.render(), en))

    speaks('english')
  })

  it('is Portuguese with the ptBR locale', () => {
    render(inProvider(probe.render(), ptBR))

    speaks('portuguese')
  })

  it('takes what a locale of the app writes and keeps the English for what it does not write', () => {
    render(inProvider(probe.render(), { locale: 'fr', dir: 'ltr', messages: en.messages, experimental: { [probe.piece]: { [first.key]: 'Texte du locale' } } }))

    expect(markup()).toContain('Texte du locale')
    expect(markup()).not.toContain(first.english)

    if (second) expect(markup()).toContain(second.english)
  })

  it('is English when the locale has no section for the piece, whatever its language tag says', () => {
    const { unmount } = render(inProvider(probe.render(), { locale: 'pt-BR', dir: 'ltr', messages: ptBR.messages }))

    speaks('english')
    unmount()
    render(inProvider(probe.render(), { locale: 'pt-BR', dir: 'ltr', messages: ptBR.messages, experimental: {} }))

    speaks('english')
  })

  it('is Portuguese again when the locale of the app spreads the section of ptBR', () => {
    render(inProvider(probe.render(), { locale: 'pt-BR', dir: 'ltr', messages: ptBR.messages, experimental: ptBR.experimental }))

    speaks('portuguese')
  })

  it('gives the labels prop the last word over the locale', () => {
    render(inProvider(probe.render('Texto da prop'), ptBR))

    expect(markup()).toContain('Texto da prop')
    expect(markup()).not.toContain(first.portuguese)
    expect(markup()).not.toContain(first.english)

    if (second) expect(markup()).toContain(second.portuguese)
  })
})
