import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { axe } from '@tests/axe.ts'

import { FileUploadList } from '@components/common/FileUpload/subcomponentes/FileUploadList/index.tsx'
import { fileUploadEn } from '@components/common/FileUpload/locales.ts'
import { ptBR } from '@locales/ptBR.ts'

const fileUploadPtBR = { ...fileUploadEn, ...ptBR.experimental?.fileUpload }

const photo = new File([new Uint8Array(1536)], 'photo.png', { type: 'image/png' })

const report = new File(['report'], 'report.pdf', { type: 'application/pdf' })

describe('FileUploadList', () => {
  it('is a list with an item for each file, with its name, its size and a button to remove it', () => {
    renderWithProviders(<FileUploadList files={[photo, report]} labels={fileUploadPtBR} locale="pt-BR" disabled={false} onRemove={vi.fn()} />)

    const list = screen.getByRole('list')

    expect(list).toHaveAttribute('data-slot', 'file-upload-list')
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)
    expect(within(list).getAllByRole('listitem').map((item) => item.getAttribute('data-slot'))).toEqual(['file-upload-item', 'file-upload-item'])
    expect([...list.querySelectorAll('[data-slot="file-upload-item-name"]')].map((item) => item.textContent)).toEqual(['photo.png', 'report.pdf'])
    expect([...list.querySelectorAll('[data-slot="file-upload-item-size"]')].map((item) => item.textContent?.replace(/\s/g, ' '))).toEqual(['1,5 kB', '6 B'])
    expect(screen.getByRole('button', { name: 'Remover photo.png' })).toHaveAttribute('type', 'button')
  })

  it('writes the size and the button name in the language it is given', () => {
    renderWithProviders(<FileUploadList files={[photo]} labels={fileUploadEn} locale="en" disabled={false} onRemove={vi.fn()} />)

    expect(document.querySelector('[data-slot="file-upload-item-size"]')?.textContent?.replace(/\s/g, ' ')).toBe('1.5 kB')
    expect(screen.getByRole('button', { name: 'Remove photo.png' })).toBeInTheDocument()
  })

  it('calls onRemove with the file of the item whose button is pressed', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()

    renderWithProviders(<FileUploadList files={[photo, report]} labels={fileUploadEn} locale="en" disabled={false} onRemove={onRemove} />)
    await user.click(screen.getByRole('button', { name: 'Remove report.pdf' }))

    expect(onRemove).toHaveBeenCalledTimes(1)
    expect(onRemove).toHaveBeenCalledWith(report)
  })

  it('disables the buttons', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()

    renderWithProviders(<FileUploadList files={[photo]} labels={fileUploadEn} locale="en" disabled onRemove={onRemove} />)
    await user.click(screen.getByRole('button', { name: 'Remove photo.png' }))

    expect(screen.getByRole('button', { name: 'Remove photo.png' })).toBeDisabled()
    expect(onRemove).not.toHaveBeenCalled()
  })

  it('keeps its items when the list changes, so the other buttons are the same elements', async () => {
    const user = userEvent.setup()

    const Holder = () => {
      const [files, setFiles] = useState([photo, report])

      return <FileUploadList files={files} labels={fileUploadEn} locale="en" disabled={false} onRemove={(file) => setFiles(files.filter((kept) => kept !== file))} />
    }

    renderWithProviders(<Holder />)

    const kept = screen.getByRole('button', { name: 'Remove report.pdf' })

    await user.click(screen.getByRole('button', { name: 'Remove photo.png' }))

    expect(screen.queryByRole('button', { name: 'Remove photo.png' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Remove report.pdf' })).toBe(kept)
  })

  it('gives each item the state at its own position, and the retry of the app', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    renderWithProviders(<FileUploadList files={[photo, report]} states={[undefined, { status: 'error', message: 'Caiu' }]} labels={fileUploadEn} locale="en" disabled={false} onRemove={vi.fn()} onRetry={onRetry} />)

    const items = screen.getAllByRole('listitem')

    expect(items[0]).not.toHaveAttribute('data-state')
    expect(items[1]).toHaveAttribute('data-state', 'error')
    expect(within(items[1] as HTMLElement).getByText('Caiu')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again: report.pdf' }))

    expect(onRetry).toHaveBeenCalledWith(report)
  })

  it('has no axe violations', async () => {
    const { container } = renderWithProviders(<FileUploadList files={[photo, report]} labels={fileUploadEn} locale="en" disabled={false} onRemove={vi.fn()} />)

    expect(await axe(container)).toHaveNoViolations()
  })
})
