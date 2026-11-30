import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderToString } from 'react-dom/server'
import { createRef, useState } from 'react'
import { axe } from '@tests/axe.ts'

import { FileUpload } from '@components/common/FileUpload/index.tsx'
import { en } from '@locales/en.ts'

import type { FileUploadRejection } from '@components/common/FileUpload/types.ts'

const photo = new File(['photo'], 'photo.png', { type: 'image/png' })

const report = new File(['report'], 'report.pdf', { type: 'application/pdf' })

const notes = new File(['notes'], 'notes.txt', { type: 'text/plain' })

const big = new File([new Uint8Array(2500)], 'big.png', { type: 'image/png' })

const input = () => document.querySelector('input[type="file"]') as HTMLInputElement

const zone = () => document.querySelector('[data-slot="file-upload-dropzone"]') as HTMLElement

const removeButtons = () => screen.queryAllByRole('button')

const names = () => [...document.querySelectorAll('[data-slot="file-upload-item-name"]')].map((item) => item.textContent)

const dropOf = (...files: File[]) => ({ dataTransfer: { files, types: ['Files'] } })

const setup = () => userEvent.setup({ applyAccept: false })

describe('FileUpload', () => {
  it('is a native file input named by its label, with the prompt inside the drop area', () => {
    renderWithProviders(<FileUpload label="Anexos" />)

    expect(screen.getByLabelText('Anexos')).toBe(input())
    expect(input()).toHaveAttribute('type', 'file')
    expect(input()).toHaveAccessibleName('Anexos')
    expect(zone()).toContainElement(input())
    expect(zone()).toHaveTextContent('Arraste arquivos ou clique para escolher')
    expect(document.querySelector('[data-slot="file-upload"]')).toBeInTheDocument()
    expect(document.querySelector('[data-slot="file-upload-label"]')).toHaveTextContent('Anexos')
    expect(document.querySelector('[data-slot="file-upload-prompt"]')).toBeInTheDocument()
    expect(document.querySelector('[data-slot="file-upload-input"]')).toBe(input())
    expect(document.querySelector('[data-slot="file-upload-list"]')).not.toBeInTheDocument()
  })

  it('is named by its prompt when there is no label', () => {
    renderWithProviders(<FileUpload />)

    expect(input()).toHaveAccessibleName('Arraste arquivos ou clique para escolher')
  })

  it('keeps the input in the tab order and does not set a tabindex of its own', async () => {
    const user = userEvent.setup()

    renderWithProviders(<FileUpload label="Anexos" />)
    await user.tab()

    expect(input()).toHaveFocus()
    expect(input()).not.toHaveAttribute('tabindex')
  })

  it('passes the native attributes to the input', () => {
    renderWithProviders(<FileUpload label="Anexos" name="files" form="send" accept="image/*" multiple required id="upload" />)

    expect(input()).toHaveAttribute('name', 'files')
    expect(input()).toHaveAttribute('form', 'send')
    expect(input()).toHaveAttribute('accept', 'image/*')
    expect(input()).toHaveAttribute('id', 'upload')
    expect(input()).toHaveAttribute('multiple')
    expect(input()).toBeRequired()
  })

  it('is single by default', () => {
    renderWithProviders(<FileUpload label="Anexos" />)

    expect(input()).not.toHaveAttribute('multiple')
  })

  it('forwards the ref to the input and merges the class and the style of the root', () => {
    const ref = createRef<HTMLInputElement>()

    renderWithProviders(<FileUpload label="Anexos" ref={ref} wrapperClassName="mine" wrapperStyle={{ opacity: 0.9 }} />)

    expect(ref.current).toBe(input())
    expect(document.querySelector('[data-slot="file-upload"]')).toHaveClass('mine')
    expect(document.querySelector('[data-slot="file-upload"]')).toHaveStyle({ opacity: '0.9' })
  })

  it('marks the root as full width', () => {
    renderWithProviders(<FileUpload label="Anexos" fullWidth />)

    expect(document.querySelector('[data-slot="file-upload"]')).toHaveAttribute('data-full-width')
  })

  describe('choosing', () => {
    it('lists the chosen file with its name, its size and a button to remove it', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" onValueChange={onValueChange} />)
      await user.upload(input(), photo)

      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(onValueChange).toHaveBeenCalledWith([photo])
      expect(names()).toEqual(['photo.png'])
      expect(document.querySelector('[data-slot="file-upload-item-size"]')).toHaveTextContent('5 B')
      expect(screen.getByRole('button', { name: 'Remover photo.png' })).toHaveAttribute('data-slot', 'file-upload-item-remove')
      expect(screen.getByRole('list')).toHaveAttribute('data-slot', 'file-upload-list')
      expect(screen.getAllByRole('listitem')).toHaveLength(1)
    })

    it('replaces the file when it is not multiple', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" onValueChange={onValueChange} />)
      await user.upload(input(), photo)
      await user.upload(input(), report)

      expect(names()).toEqual(['report.pdf'])
      expect(onValueChange).toHaveBeenLastCalledWith([report])
    })

    it('adds to the list when it is multiple', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" multiple onValueChange={onValueChange} />)
      await user.upload(input(), photo)
      await user.upload(input(), [report, notes])

      expect(names()).toEqual(['photo.png', 'report.pdf', 'notes.txt'])
      expect(onValueChange).toHaveBeenLastCalledWith([photo, report, notes])
    })

    it('ignores a file that is already in the list', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" multiple onValueChange={onValueChange} />)
      await user.upload(input(), photo)
      await user.upload(input(), [photo, new File(['photo'], 'photo.png', { type: 'image/png', lastModified: photo.lastModified })])

      expect(names()).toEqual(['photo.png'])
      expect(onValueChange).toHaveBeenCalledTimes(1)
    })

    it('shows the size in the unit and in the language of the provider', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" multiple />)
      await user.upload(input(), [new File([new Uint8Array(1536)], 'a.bin'), new File([new Uint8Array(12_345)], 'b.bin'), new File([new Uint8Array(2_500_000)], 'c.bin')])

      const sizes = [...document.querySelectorAll('[data-slot="file-upload-item-size"]')].map((item) => item.textContent?.replace(/\s/g, ' '))

      expect(sizes).toEqual(['1,5 kB', '12 kB', '2,5 MB'])
    })

    it('shows the size with the separators of the English locale', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Files" />, { locale: en })
      await user.upload(input(), new File([new Uint8Array(1536)], 'a.bin'))

      expect(document.querySelector('[data-slot="file-upload-item-size"]')?.textContent?.replace(/\s/g, ' ')).toBe('1.5 kB')
    })

    it('does nothing when the dialog is cancelled and the list keeps its files', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" onValueChange={onValueChange} defaultValue={[photo]} />)
      fireEvent.change(input())

      expect(onValueChange).not.toHaveBeenCalled()
      expect(names()).toEqual(['photo.png'])
      await user.tab()
    })

    it('hides the list on request and still keeps the value', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" hideList onValueChange={onValueChange} />)
      await user.upload(input(), photo)

      expect(onValueChange).toHaveBeenCalledWith([photo])
      expect(screen.queryByRole('list')).not.toBeInTheDocument()
      expect(screen.getByRole('status')).toHaveTextContent('photo.png adicionado.')
    })
  })

  describe('the rules', () => {
    it.each([
      ['an extension', '.pdf', report, photo],
      ['an extension in capitals', '.PDF', report, photo],
      ['a MIME type', 'application/pdf', report, photo],
      ['a wildcard', 'image/*', photo, report],
      ['a list', 'image/png, .pdf', report, notes]
    ])('refuses a file by type with %s', async (_, accept, accepted, refused) => {
      const user = setup()
      const onReject = vi.fn()
      const onValueChange = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" multiple accept={accept} onReject={onReject} onValueChange={onValueChange} />)
      await user.upload(input(), [accepted, refused])

      expect(names()).toEqual([accepted.name])
      expect(onValueChange).toHaveBeenCalledWith([accepted])
      expect(onReject).toHaveBeenCalledWith([{ file: refused, reason: 'type' }])
    })

    it('accepts anything when there is no accept', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" multiple />)
      await user.upload(input(), [photo, report, notes])

      expect(names()).toHaveLength(3)
    })

    it('refuses a file that is larger than maxSize and takes one that is exactly that size', async () => {
      const user = setup()
      const onReject = vi.fn()
      const exact = new File([new Uint8Array(2000)], 'exact.png', { type: 'image/png' })

      renderWithProviders(<FileUpload label="Anexos" multiple maxSize={2000} onReject={onReject} />)
      await user.upload(input(), [big, exact])

      expect(names()).toEqual(['exact.png'])
      expect(onReject).toHaveBeenCalledWith([{ file: big, reason: 'size' }])
    })

    it('refuses the files beyond maxFiles, counting the ones already in the list', async () => {
      const user = setup()
      const onReject = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" multiple maxFiles={2} onReject={onReject} />)
      await user.upload(input(), photo)
      await user.upload(input(), [report, notes])

      expect(names()).toEqual(['photo.png', 'report.pdf'])
      expect(onReject).toHaveBeenCalledWith([{ file: notes, reason: 'count' }])

      await user.upload(input(), new File(['x'], 'later.txt'))

      expect(names()).toEqual(['photo.png', 'report.pdf'])
      expect(onReject).toHaveBeenLastCalledWith([{ file: expect.objectContaining({ name: 'later.txt' }), reason: 'count' }])
    })

    it('takes only the first file of several when it is not multiple, and refuses the others by count', async () => {
      const user = setup()
      const onReject = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" onReject={onReject} />)
      fireEvent.drop(zone(), dropOf(photo, report))

      expect(names()).toEqual(['photo.png'])
      expect(onReject).toHaveBeenCalledWith([{ file: report, reason: 'count' }])
      await user.tab()
    })

    it('does not count a file that was refused for another reason against maxFiles', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" multiple maxFiles={1} accept="image/*" />)
      await user.upload(input(), [notes, photo, report])

      expect(names()).toEqual(['photo.png'])
    })

    it('reports a type before a size and a size before a count', async () => {
      const user = setup()
      const onReject = vi.fn()
      const bigPdf = new File([new Uint8Array(5000)], 'big.pdf', { type: 'application/pdf' })

      renderWithProviders(<FileUpload label="Anexos" multiple accept="image/*" maxSize={2000} maxFiles={1} onReject={onReject} />)
      await user.upload(input(), [bigPdf, big, photo, new File(['a'], 'a.png', { type: 'image/png' })])

      const rejections = onReject.mock.calls[0]?.[0] as FileUploadRejection[]

      expect(rejections.map(({ file, reason }) => [file.name, reason])).toEqual([
        ['big.pdf', 'type'],
        ['big.png', 'size'],
        ['a.png', 'count']
      ])
    })

    it('does not call onReject nor onValueChange when everything is accepted or nothing changes', async () => {
      const user = setup()
      const onReject = vi.fn()
      const onValueChange = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" accept="image/*" onReject={onReject} onValueChange={onValueChange} />)
      await user.upload(input(), photo)

      expect(onReject).not.toHaveBeenCalled()

      await user.upload(input(), report)

      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(onReject).toHaveBeenCalledTimes(1)
    })

    it('applies the same rules to dropped files', () => {
      const onReject = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" multiple accept="image/*" maxSize={2000} onReject={onReject} />)
      fireEvent.drop(zone(), dropOf(photo, report, big))

      expect(names()).toEqual(['photo.png'])
      expect(onReject).toHaveBeenCalledWith([
        { file: report, reason: 'type' },
        { file: big, reason: 'size' }
      ])
    })
  })

  describe('the announcement', () => {
    it('says what came in and what was refused, and why', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" multiple accept="image/*" maxSize={2000} maxFiles={2} />)
      await user.upload(input(), [photo, report, big, new File(['a'], 'a.png', { type: 'image/png' }), new File(['b'], 'b.png', { type: 'image/png' })])

      expect(screen.getByRole('status')).toHaveTextContent('2 arquivos adicionados.')
      expect(screen.getByRole('status')).toHaveTextContent('report.pdf não foi adicionado: este tipo de arquivo não é aceito.')
      expect(screen.getByRole('status')).toHaveTextContent('big.png não foi adicionado: é maior que 2 kB.')
      expect(screen.getByRole('status')).toHaveTextContent('b.png não foi adicionado: são permitidos no máximo 2 arquivos.')
    })

    it('says that one file is the limit when it is not multiple', () => {
      renderWithProviders(<FileUpload label="Anexos" />)
      fireEvent.drop(zone(), dropOf(photo, report))

      expect(screen.getByRole('status')).toHaveTextContent('report.pdf não foi adicionado: só é permitido um arquivo.')
    })

    it('is a polite live region that is read as a whole', () => {
      renderWithProviders(<FileUpload label="Anexos" />)

      expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite')
      expect(screen.getByRole('status')).toHaveAttribute('aria-atomic', 'true')
      expect(screen.getByRole('status')).toBeEmptyDOMElement()
    })

    it('says what was removed', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" defaultValue={[photo]} />)
      await user.click(screen.getByRole('button', { name: 'Remover photo.png' }))

      expect(screen.getByRole('status')).toHaveTextContent('photo.png removido.')
    })

    it('speaks English with the English locale', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Files" accept="image/*" />, { locale: en })

      expect(zone()).toHaveTextContent('Drag files or click to choose')

      await user.upload(input(), photo)

      expect(screen.getByRole('status')).toHaveTextContent('photo.png added.')
      expect(screen.getByRole('button', { name: 'Remove photo.png' })).toBeInTheDocument()

      await user.upload(input(), report)

      expect(screen.getByRole('status')).toHaveTextContent('report.pdf was not added: this type of file is not accepted.')
    })

    it('uses the texts of the labels prop over the ones of the language', async () => {
      const user = setup()

      renderWithProviders(
        <FileUpload
          label="Archivos"
          labels={{ prompt: 'Suelte aquí', remove: (name) => `Quitar ${name}`, added: (list) => `Se añadió ${list.join(', ')}.` }}
        />
      )
      await user.upload(input(), photo)

      expect(zone()).toHaveTextContent('Suelte aquí')
      expect(screen.getByRole('button', { name: 'Quitar photo.png' })).toBeInTheDocument()
      expect(screen.getByRole('status')).toHaveTextContent('Se añadió photo.png.')
    })
  })

  describe('removing', () => {
    it('takes the file out of the list and of the value', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" multiple defaultValue={[photo, report]} onValueChange={onValueChange} />)
      await user.click(screen.getByRole('button', { name: 'Remover photo.png' }))

      expect(names()).toEqual(['report.pdf'])
      expect(onValueChange).toHaveBeenCalledWith([report])
    })

    it('moves the focus to the next remove button', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" multiple defaultValue={[photo, report, notes]} />)
      await user.click(screen.getByRole('button', { name: 'Remover photo.png' }))

      expect(screen.getByRole('button', { name: 'Remover report.pdf' })).toHaveFocus()

      await user.click(screen.getByRole('button', { name: 'Remover report.pdf' }))

      expect(screen.getByRole('button', { name: 'Remover notes.txt' })).toHaveFocus()
    })

    it('moves the focus to the previous remove button when the last one was removed', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" multiple defaultValue={[photo, report]} />)
      await user.click(screen.getByRole('button', { name: 'Remover report.pdf' }))

      expect(screen.getByRole('button', { name: 'Remover photo.png' })).toHaveFocus()
    })

    it('moves the focus to the input when the list is empty', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" defaultValue={[photo]} />)
      await user.click(screen.getByRole('button', { name: 'Remover photo.png' }))

      expect(screen.queryByRole('list')).not.toBeInTheDocument()
      expect(input()).toHaveFocus()
    })

    it('removes with the keyboard', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" multiple defaultValue={[photo, report]} />)
      await user.tab()
      await user.tab()

      expect(screen.getByRole('button', { name: 'Remover photo.png' })).toHaveFocus()

      await user.keyboard('{Enter}')

      expect(names()).toEqual(['report.pdf'])
      expect(screen.getByRole('button', { name: 'Remover report.pdf' })).toHaveFocus()
    })

    it('clears the native input too, so the same file can be chosen again', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" name="files" />)
      await user.upload(input(), photo)

      expect(input().files).toHaveLength(1)

      await user.click(screen.getByRole('button', { name: 'Remover photo.png' }))

      expect(input().files).toHaveLength(0)

      await user.upload(input(), photo)

      expect(names()).toEqual(['photo.png'])
    })

    it('does not move the focus when the value is controlled and the parent keeps the file', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" multiple value={[photo, report]} onValueChange={vi.fn()} />)
      await user.click(screen.getByRole('button', { name: 'Remover photo.png' }))

      expect(names()).toEqual(['photo.png', 'report.pdf'])
      expect(screen.getByRole('button', { name: 'Remover photo.png' })).toHaveFocus()
    })
  })

  describe('controlled and not controlled', () => {
    it('starts with the defaultValue', () => {
      renderWithProviders(<FileUpload label="Anexos" multiple defaultValue={[photo, report]} />)

      expect(names()).toEqual(['photo.png', 'report.pdf'])
    })

    it('shows what the app passes and only changes when the app says so', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" value={[]} onValueChange={onValueChange} />)
      await user.upload(input(), photo)

      expect(onValueChange).toHaveBeenCalledWith([photo])
      expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })

    it('follows the value of a parent that holds the state, and shows a change that comes from outside', async () => {
      const user = setup()

      const Holder = () => {
        const [files, setFiles] = useState<File[]>([])

        return (
          <>
            <FileUpload label="Anexos" multiple value={files} onValueChange={setFiles} />
            <button type="button" onClick={() => setFiles([notes])}>
              Set notes
            </button>
            <output>{files.map((file) => file.name).join(',')}</output>
          </>
        )
      }

      renderWithProviders(<Holder />)
      await user.upload(input(), [photo, report])

      expect(document.querySelector('output')).toHaveTextContent('photo.png,report.pdf')

      await user.click(screen.getByRole('button', { name: 'Set notes' }))

      expect(names()).toEqual(['notes.txt'])

      await user.click(screen.getByRole('button', { name: 'Remover notes.txt' }))

      expect(document.querySelector('output')).toBeEmptyDOMElement()
    })

    it('puts the native input back in line with the value when the parent refuses a change', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" name="files" value={[]} onValueChange={vi.fn()} />)
      await user.upload(input(), photo)

      await waitFor(() => expect(input().files).toHaveLength(0))
    })
  })

  describe('dragging', () => {
    it('turns data-dragging on while a file is over the area and off when it leaves', () => {
      renderWithProviders(<FileUpload label="Anexos" />)

      expect(zone()).not.toHaveAttribute('data-dragging')

      fireEvent.dragEnter(zone(), dropOf())

      expect(zone()).toHaveAttribute('data-dragging')

      fireEvent.dragLeave(zone(), dropOf())

      expect(zone()).not.toHaveAttribute('data-dragging')
    })

    it('stays on while the file goes over the children of the area', () => {
      renderWithProviders(<FileUpload label="Anexos" />)

      const prompt = document.querySelector('[data-slot="file-upload-prompt"]') as HTMLElement

      fireEvent.dragEnter(zone(), dropOf())
      fireEvent.dragEnter(prompt, dropOf())
      fireEvent.dragLeave(zone(), dropOf())

      expect(zone()).toHaveAttribute('data-dragging')

      fireEvent.dragLeave(prompt, dropOf())

      expect(zone()).not.toHaveAttribute('data-dragging')
    })

    it('ignores what is dragged when it is not a file', () => {
      renderWithProviders(<FileUpload label="Anexos" />)
      fireEvent.dragEnter(zone(), { dataTransfer: { types: ['text/plain'], files: [] } })

      expect(zone()).not.toHaveAttribute('data-dragging')
    })

    it('turns it off when the files are dropped, and takes them', () => {
      renderWithProviders(<FileUpload label="Anexos" />)
      fireEvent.dragEnter(zone(), dropOf(photo))
      fireEvent.drop(zone(), dropOf(photo))

      expect(zone()).not.toHaveAttribute('data-dragging')
      expect(names()).toEqual(['photo.png'])
    })

    it('prevents the default of dragover and drop, so the browser does not open the file', () => {
      renderWithProviders(<FileUpload label="Anexos" />)

      expect(fireEvent.dragOver(zone(), dropOf(photo))).toBe(false)
      expect(fireEvent.drop(zone(), dropOf(photo))).toBe(false)
    })

    it('asks for a copy while a file is over the area', () => {
      renderWithProviders(<FileUpload label="Anexos" />)

      const dataTransfer = { files: [photo], types: ['Files'], dropEffect: 'none' }

      fireEvent.dragOver(zone(), { dataTransfer })

      expect(dataTransfer.dropEffect).toBe('copy')
    })

    it('ignores the drag when it is disabled, and still keeps the browser from opening the file', () => {
      renderWithProviders(<FileUpload label="Anexos" disabled />)

      const dataTransfer = { files: [photo], types: ['Files'], dropEffect: 'copy' }

      fireEvent.dragEnter(zone(), { dataTransfer })

      expect(zone()).not.toHaveAttribute('data-dragging')
      expect(fireEvent.dragOver(zone(), { dataTransfer })).toBe(false)
      expect(dataTransfer.dropEffect).toBe('none')
      expect(fireEvent.drop(zone(), { dataTransfer })).toBe(false)
      expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })

    it('does not crash when a drop carries no files', () => {
      renderWithProviders(<FileUpload label="Anexos" />)
      fireEvent.drop(zone(), { dataTransfer: { types: ['text/plain'] } })

      expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })
  })

  describe('the field', () => {
    it('shows the helper text and ties it to the input', () => {
      renderWithProviders(<FileUpload label="Anexos" helperText="Até 2 MB" />)

      expect(screen.getByText('Até 2 MB')).toHaveAttribute('data-slot', 'file-upload-helper')
      expect(input()).toHaveAccessibleDescription('Até 2 MB')
      expect(input()).not.toHaveAttribute('aria-invalid')
    })

    it('shows the error in an alert, marks the input as invalid and replaces the helper text', () => {
      renderWithProviders(<FileUpload label="Anexos" helperText="Até 2 MB" error="Escolha um arquivo" />)

      expect(screen.getByRole('alert')).toHaveTextContent('Escolha um arquivo')
      expect(screen.getByRole('alert')).toHaveAttribute('data-slot', 'file-upload-error')
      expect(input()).toHaveAttribute('aria-invalid', 'true')
      expect(input()).toHaveAccessibleDescription('Escolha um arquivo')
      expect(screen.queryByText('Até 2 MB')).not.toBeInTheDocument()
      expect(document.querySelector('[data-slot="file-upload"]')).toHaveAttribute('data-invalid')
    })

    it('draws the required mark outside the accessible name and passes the native attribute', () => {
      renderWithProviders(<FileUpload label="Anexos" required />)

      const mark = document.querySelector('[data-slot="file-upload-required"]') as HTMLElement

      expect(mark).toHaveAttribute('aria-hidden', 'true')
      expect(mark.parentElement).toBe(document.querySelector('[data-slot="file-upload-label"]'))
      expect(input()).toBeRequired()
      expect(input()).toHaveAccessibleName('Anexos')
    })

    it('draws no mark when it is required without a label', () => {
      renderWithProviders(<FileUpload required />)

      expect(document.querySelector('[data-slot="file-upload-required"]')).not.toBeInTheDocument()
      expect(input()).toBeRequired()
    })

    it('disables the input, the remove buttons and the drop, and marks the root as disabled', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" disabled defaultValue={[photo]} onValueChange={onValueChange} />)

      expect(input()).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Remover photo.png' })).toBeDisabled()
      expect(document.querySelector('[data-slot="file-upload"]')).toHaveAttribute('aria-disabled', 'true')
      expect(document.querySelector('[data-slot="file-upload"]')).toHaveAttribute('data-disabled')

      await user.upload(input(), report)
      fireEvent.drop(zone(), dropOf(report))
      await user.click(screen.getByRole('button', { name: 'Remover photo.png' }))

      expect(onValueChange).not.toHaveBeenCalled()
      expect(names()).toEqual(['photo.png'])
    })

    it('has no aria-disabled when it is enabled', () => {
      renderWithProviders(<FileUpload label="Anexos" />)

      expect(document.querySelector('[aria-disabled]')).toBeNull()
    })
  })

  describe('in a form', () => {
    it('gives the form back its default files when it is reset', async () => {
      const user = setup()

      renderWithProviders(
        <form>
          <FileUpload label="Anexos" name="files" multiple defaultValue={[photo]} />
          <button type="reset">Reset</button>
        </form>
      )
      await user.upload(input(), [report, notes])

      expect(names()).toEqual(['photo.png', 'report.pdf', 'notes.txt'])

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      await waitFor(() => expect(names()).toEqual(['photo.png']))
    })

    it('empties the list on reset when there was no default', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      renderWithProviders(
        <form>
          <FileUpload label="Anexos" onValueChange={onValueChange} />
          <button type="reset">Reset</button>
        </form>
      )
      await user.upload(input(), photo)
      await user.click(screen.getByRole('button', { name: 'Reset' }))

      await waitFor(() => expect(screen.queryByRole('list')).not.toBeInTheDocument())

      expect(onValueChange).toHaveBeenLastCalledWith([])
      expect(screen.getByRole('status')).toBeEmptyDOMElement()
    })

    it('resets a field that belongs to a form by the form attribute', async () => {
      const user = setup()

      renderWithProviders(
        <>
          <form id="outside">
            <button type="reset">Reset</button>
          </form>
          <FileUpload label="Anexos" form="outside" />
        </>
      )
      await user.upload(input(), photo)
      await user.click(screen.getByRole('button', { name: 'Reset' }))

      await waitFor(() => expect(screen.queryByRole('list')).not.toBeInTheDocument())
    })

    it('does not reset when the reset is cancelled by the page', async () => {
      const user = setup()

      renderWithProviders(
        <form onReset={(event) => event.preventDefault()}>
          <FileUpload label="Anexos" />
          <button type="reset">Reset</button>
        </form>
      )
      await user.upload(input(), photo)
      await user.click(screen.getByRole('button', { name: 'Reset' }))
      await new Promise((resolve) => setTimeout(resolve, 20))

      expect(names()).toEqual(['photo.png'])
    })
  })

  describe('on the server', () => {
    it('renders the label, the area and the prompt, with a list for the files it starts with', () => {
      const html = renderToString(<FileUpload label="Anexos" defaultValue={[photo]} />)

      expect(html).toContain('type="file"')
      expect(html).toContain('data-slot="file-upload-dropzone"')
      expect(html).toContain('photo.png')
    })
  })

  describe('accessibility', () => {
    it('has no axe violations with a label, a helper text and a list', async () => {
      const { container } = renderWithProviders(<FileUpload label="Anexos" helperText="Até 2 MB" multiple required defaultValue={[photo, report]} />)

      expect(await axe(container)).toHaveNoViolations()
    })

    it('has no axe violations with an error, with no label and when disabled', async () => {
      const { container } = renderWithProviders(
        <>
          <FileUpload label="Anexos" error="Escolha um arquivo" />
          <FileUpload />
          <FileUpload label="Fechado" disabled defaultValue={[photo]} />
        </>
      )

      expect(await axe(container)).toHaveNoViolations()
    })

    it('lists the files in a list that keeps its role', () => {
      renderWithProviders(<FileUpload label="Anexos" multiple defaultValue={[photo, report]} />)

      const list = screen.getByRole('list')

      expect(within(list).getAllByRole('listitem')).toHaveLength(2)
      expect(removeButtons().map((button) => button.getAttribute('aria-label'))).toEqual(['Remover photo.png', 'Remover report.pdf'])
    })
  })
})
