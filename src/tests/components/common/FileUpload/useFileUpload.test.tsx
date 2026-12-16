import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { axe } from '@tests/axe.ts'

import { FileUpload } from '@components/common/FileUpload/index.tsx'
import { en } from '@locales/en.ts'

import type { FileUploadItemState } from '@components/common/FileUpload/types.ts'
import type { FileUploadProps } from '@components/common/FileUpload/types.ts'

const photo = new File(['photo'], 'photo.png', { type: 'image/png' })

const report = new File(['report'], 'report.pdf', { type: 'application/pdf' })

const notes = new File(['notes'], 'notes.txt', { type: 'text/plain' })

const later = new File(['later'], 'later.txt', { type: 'text/plain' })

const big = new File([new Uint8Array(2500)], 'big.png', { type: 'image/png' })

type Plan = Record<string, FileUploadItemState | undefined>

const input = () => document.querySelector('input[type="file"]') as HTMLInputElement

const zone = () => document.querySelector('[data-slot="file-upload-dropzone"]') as HTMLElement

const items = () => [...document.querySelectorAll<HTMLElement>('[data-slot="file-upload-item"]')]

const stateOf = (item: HTMLElement) => item.querySelector('[data-slot="file-upload-item-state"]') as HTMLElement

const rejections = () => document.querySelector('[data-slot="file-upload-rejections"]') as HTMLElement | null

const status = () => screen.getByRole('status')

const dropOf = (...files: File[]) => ({ dataTransfer: { files, types: ['Files'] } })

const setup = () => userEvent.setup({ applyAccept: false })

const Steps = ({ steps, files = [photo, report], ...props }: { steps: Plan[]; files?: File[] } & FileUploadProps) => {
  const [step, setStep] = useState(0)
  const [renders, setRenders] = useState(0)

  return (
    <>
      <FileUpload label="Anexos" multiple value={files} onValueChange={vi.fn()} itemState={(file) => steps[step]?.[file.name]} {...props} />
      <button type="button" onClick={() => setStep(step + 1)}>
        Next
      </button>
      <button type="button" onClick={() => setRenders(renders + 1)}>
        Render again
      </button>
    </>
  )
}

const markupWith = (itemState: FileUploadProps['itemState']) => {
  const { unmount } = renderWithProviders(<FileUpload label="Anexos" multiple defaultValue={[photo, report]} itemState={itemState} />)
  const markup = (document.querySelector('[data-slot="file-upload"]') as HTMLElement).outerHTML.replace(/_r_[a-z0-9]+_/g, 'id')

  unmount()

  return markup
}

describe('the state of each upload', () => {
  describe('without a state', () => {
    it('renders the list as it always did when there is no itemState or when it returns nothing', () => {
      const bare = markupWith(undefined)

      expect(markupWith(() => undefined)).toBe(bare)
      expect(bare).not.toContain('file-upload-item-state')
      expect(bare).not.toContain('data-state')
    })

    it('does not call itemState when the list is hidden', () => {
      const itemState = vi.fn(() => ({ status: 'done' as const }))

      renderWithProviders(<FileUpload label="Anexos" hideList defaultValue={[photo]} itemState={itemState} />)

      expect(itemState).not.toHaveBeenCalled()
      expect(status()).toBeEmptyDOMElement()
    })

    it('calls itemState with each file of the value', () => {
      const itemState = vi.fn(() => undefined)

      renderWithProviders(<FileUpload label="Anexos" multiple defaultValue={[photo, report]} itemState={itemState} />)

      expect(itemState).toHaveBeenCalledWith(photo)
      expect(itemState).toHaveBeenCalledWith(report)
    })
  })

  describe('each status', () => {
    it('writes that the file is queued', () => {
      renderWithProviders(<FileUpload label="Anexos" defaultValue={[photo]} itemState={() => ({ status: 'queued' })} />)

      expect(items()[0]).toHaveAttribute('data-state', 'queued')
      expect(stateOf(items()[0] as HTMLElement)).toHaveTextContent('Na fila')
      expect(within(items()[0] as HTMLElement).getByRole('button', { name: 'Remover photo.png' })).toBeInTheDocument()
    })

    it('draws a progress bar named after the file, on a scale of 0 to 100', () => {
      renderWithProviders(<FileUpload label="Anexos" defaultValue={[photo]} itemState={() => ({ status: 'uploading', progress: 40 })} />)

      const bar = screen.getByRole('progressbar', { name: 'Enviando photo.png' })

      expect(items()[0]).toHaveAttribute('data-state', 'uploading')
      expect(stateOf(items()[0] as HTMLElement)).toContainElement(bar)
      expect(bar).toHaveAttribute('aria-valuenow', '40')
      expect(bar).toHaveAttribute('aria-valuemin', '0')
      expect(bar).toHaveAttribute('aria-valuemax', '100')
      expect(bar).toHaveAttribute('data-variant', 'linear')
      expect(bar).toHaveAttribute('data-size', 'sm')
    })

    it('draws an indeterminate bar while the progress is not known', () => {
      renderWithProviders(<FileUpload label="Anexos" defaultValue={[photo]} itemState={() => ({ status: 'uploading' })} />)

      const bar = screen.getByRole('progressbar', { name: 'Enviando photo.png' })

      expect(bar).not.toHaveAttribute('aria-valuenow')
      expect(bar).toHaveAttribute('data-state', 'indeterminate')
    })

    it('says that the file was uploaded, with a check that is hidden from assistive technology', () => {
      renderWithProviders(<FileUpload label="Anexos" defaultValue={[photo]} itemState={() => ({ status: 'done' })} />)

      const state = stateOf(items()[0] as HTMLElement)

      expect(items()[0]).toHaveAttribute('data-state', 'done')
      expect(state).toHaveTextContent('Enviado')
      expect(state.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    })

    it('shows the message of the error, or a generic text without one', () => {
      renderWithProviders(
        <FileUpload
          label="Anexos"
          multiple
          defaultValue={[photo, report]}
          itemState={(file) => (file === photo ? { status: 'error', message: 'A conexão caiu' } : { status: 'error' })}
        />
      )

      expect(items().map((item) => item.getAttribute('data-state'))).toEqual(['error', 'error'])
      expect(stateOf(items()[0] as HTMLElement)).toHaveTextContent('A conexão caiu')
      expect(stateOf(items()[1] as HTMLElement)).toHaveTextContent('Falha no envio')
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('uses the texts of the English locale', () => {
      renderWithProviders(
        <FileUpload label="Files" multiple defaultValue={[photo, report, notes]} itemState={(file) => (file === photo ? { status: 'queued' } : file === report ? { status: 'uploading', progress: 10 } : { status: 'done' })} />,
        { locale: en }
      )

      expect(stateOf(items()[0] as HTMLElement)).toHaveTextContent('Queued')
      expect(screen.getByRole('progressbar', { name: 'Uploading report.pdf' })).toBeInTheDocument()
      expect(stateOf(items()[2] as HTMLElement)).toHaveTextContent('Uploaded')
    })

    it('takes the texts of the labels prop over the ones of the language', () => {
      renderWithProviders(<FileUpload label="Anexos" defaultValue={[photo]} labels={{ queued: 'Esperando' }} itemState={() => ({ status: 'queued' })} />)

      expect(stateOf(items()[0] as HTMLElement)).toHaveTextContent('Esperando')
    })

    it('follows the state when the app changes it, and keeps the same items', async () => {
      const user = setup()

      renderWithProviders(
        <Steps
          steps={[
            { 'photo.png': { status: 'queued' }, 'report.pdf': { status: 'queued' } },
            { 'photo.png': { status: 'uploading', progress: 50 }, 'report.pdf': { status: 'queued' } },
            { 'photo.png': { status: 'done' } }
          ]}
        />
      )

      const first = items()[0]

      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(screen.getByRole('progressbar', { name: 'Enviando photo.png' })).toHaveAttribute('aria-valuenow', '50')

      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(items()[0]).toBe(first)
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
      expect(stateOf(items()[0] as HTMLElement)).toHaveTextContent('Enviado')
      expect(items()[1]?.querySelector('[data-slot="file-upload-item-state"]')).toBeNull()
      expect(items()[1]).not.toHaveAttribute('data-state')
    })
  })

  describe('trying again', () => {
    it('shows the button only in an error and only when the app gives onRetry', () => {
      renderWithProviders(
        <>
          <FileUpload label="Com retry" multiple defaultValue={[photo, report, notes]} onRetry={vi.fn()} itemState={(file) => (file === photo ? { status: 'error' } : file === report ? { status: 'uploading' } : { status: 'queued' })} />
          <FileUpload label="Sem retry" defaultValue={[big]} itemState={() => ({ status: 'error' })} />
        </>
      )

      const buttons = document.querySelectorAll('[data-slot="file-upload-item-retry"]')

      expect(buttons).toHaveLength(1)
      expect(buttons[0]).toBe(screen.getByRole('button', { name: 'Tentar de novo: photo.png' }))
      expect(buttons[0]).toHaveTextContent('Tentar de novo')
      expect(buttons[0]).toHaveAttribute('type', 'button')
      expect(screen.queryByRole('button', { name: /big.png/ })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Tentar de novo: big.png' })).not.toBeInTheDocument()
    })

    it('calls onRetry with the file and moves the focus to the remove button of the same item', async () => {
      const user = setup()
      const onRetry = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" multiple defaultValue={[photo, report]} onRetry={onRetry} itemState={() => ({ status: 'error', message: 'Falhou' })} />)
      await user.click(screen.getByRole('button', { name: 'Tentar de novo: report.pdf' }))

      expect(onRetry).toHaveBeenCalledTimes(1)
      expect(onRetry).toHaveBeenCalledWith(report)
      expect(screen.getByRole('button', { name: 'Remover report.pdf' })).toHaveFocus()
    })

    it('keeps the focus on the remove button when the app puts the file back to uploading', async () => {
      const user = setup()

      const Holder = () => {
        const [retrying, setRetrying] = useState(false)

        return <FileUpload label="Anexos" defaultValue={[photo]} onRetry={() => setRetrying(true)} itemState={() => (retrying ? { status: 'uploading' } : { status: 'error' })} />
      }

      renderWithProviders(<Holder />)
      await user.click(screen.getByRole('button', { name: 'Tentar de novo: photo.png' }))

      expect(screen.queryByRole('button', { name: 'Tentar de novo: photo.png' })).not.toBeInTheDocument()
      expect(screen.getByRole('progressbar')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Remover photo.png' })).toHaveFocus()
    })

    it('is disabled with the component, and calls nothing', async () => {
      const user = setup()
      const onRetry = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" disabled defaultValue={[photo]} onRetry={onRetry} itemState={() => ({ status: 'error' })} />)
      await user.click(screen.getByRole('button', { name: 'Tentar de novo: photo.png' }))

      expect(screen.getByRole('button', { name: 'Tentar de novo: photo.png' })).toBeDisabled()
      expect(onRetry).not.toHaveBeenCalled()
    })
  })

  describe('the announcements', () => {
    it('says once that a file was uploaded, and does not say it again on another render', async () => {
      const user = setup()

      renderWithProviders(<Steps steps={[{ 'photo.png': { status: 'uploading' } }, { 'photo.png': { status: 'done' } }]} />)

      expect(status()).toBeEmptyDOMElement()

      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(status()).toHaveTextContent('photo.png enviado.')

      await user.click(screen.getByRole('button', { name: 'Render again' }))

      expect(status()).toHaveTextContent('photo.png enviado.')
    })

    it('does not speak twice for a status it already announced, even after the status goes through another one', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      renderWithProviders(
        <Steps
          files={[photo]}
          onValueChange={onValueChange}
          steps={[{ 'photo.png': { status: 'done' } }, { 'photo.png': { status: 'done', message: 'x' } }, { 'photo.png': { status: 'error', message: 'Caiu' } }]}
        />
      )

      expect(status()).toHaveTextContent('photo.png enviado.')

      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(status()).toHaveTextContent('photo.png enviado.')

      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(status()).toHaveTextContent('Não foi possível enviar photo.png. Caiu')
    })

    it('says an error with its message, and says it again when the file fails a second time', async () => {
      const user = setup()

      renderWithProviders(
        <Steps
          files={[photo]}
          steps={[{ 'photo.png': { status: 'error', message: 'Sem rede' } }, { 'photo.png': { status: 'uploading' } }, { 'photo.png': { status: 'error', message: 'Sem rede de novo' } }]}
        />
      )

      expect(status()).toHaveTextContent('Não foi possível enviar photo.png. Sem rede')

      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(status()).toHaveTextContent('Não foi possível enviar photo.png. Sem rede')

      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(status()).toHaveTextContent('Não foi possível enviar photo.png. Sem rede de novo')
    })

    it('changes the live region when the same failure has to be said a second time, so that it is spoken again', async () => {
      const user = setup()
      const failure = { 'photo.png': { status: 'error' as const, message: 'Sem rede' } }

      renderWithProviders(<Steps files={[photo]} steps={[failure, { 'photo.png': { status: 'uploading' } }, failure]} />)

      const first = status().textContent

      await user.click(screen.getByRole('button', { name: 'Next' }))
      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(status().textContent).not.toBe(first)
      expect(status()).toHaveTextContent(/^Não foi possível enviar photo\.png\. Sem rede$/)
    })

    it('changes the live region when the same file is refused twice in a row', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" accept="image/*" />)
      await user.upload(input(), notes)

      const first = status().textContent

      await user.upload(input(), notes)

      expect(status().textContent).not.toBe(first)
      expect(status()).toHaveTextContent(/^notes\.txt não foi adicionado: este tipo de arquivo não é aceito\.$/)
    })

    it('says an error without a message with the name of the file only', () => {
      renderWithProviders(<FileUpload label="Anexos" defaultValue={[photo]} itemState={() => ({ status: 'error' })} />)

      expect(status()).toHaveTextContent(/^Não foi possível enviar photo\.png\.$/)
    })

    it('never says the queue or the progress', async () => {
      const user = setup()

      renderWithProviders(
        <Steps
          steps={[
            { 'photo.png': { status: 'queued' }, 'report.pdf': { status: 'queued' } },
            { 'photo.png': { status: 'uploading', progress: 10 }, 'report.pdf': { status: 'queued' } },
            { 'photo.png': { status: 'uploading', progress: 80 }, 'report.pdf': { status: 'uploading' } }
          ]}
        />
      )
      await user.click(screen.getByRole('button', { name: 'Next' }))
      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(status()).toBeEmptyDOMElement()
    })

    it('puts the files that finish in the same render in one sentence', async () => {
      const user = setup()

      renderWithProviders(<Steps files={[photo, report, notes]} steps={[{ 'photo.png': { status: 'uploading' } }, { 'photo.png': { status: 'done' }, 'report.pdf': { status: 'done' }, 'notes.txt': { status: 'uploading' } }]} />)
      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(status()).toHaveTextContent(/^2 arquivos enviados\.$/)
    })

    it('puts what was uploaded and what failed in the same render in one message', async () => {
      const user = setup()

      renderWithProviders(
        <Steps
          files={[photo, report, notes]}
          steps={[{}, { 'photo.png': { status: 'done' }, 'report.pdf': { status: 'error', message: 'Grande demais' }, 'notes.txt': { status: 'error' } }]}
        />
      )
      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(status()).toHaveTextContent(/^photo\.png enviado\. Não foi possível enviar report\.pdf\. Grande demais Não foi possível enviar notes\.txt\.$/)
    })

    it('joins what came in with the files that finish in the same update', async () => {
      const user = setup()

      const Holder = () => {
        const [files, setFiles] = useState<File[]>([photo])
        const [done, setDone] = useState(false)

        return <FileUpload label="Anexos" multiple value={files} onValueChange={(next) => { setFiles(next); setDone(true) }} itemState={() => (done ? { status: 'done' } : { status: 'uploading' })} />
      }

      renderWithProviders(<Holder />)
      await user.upload(input(), report)

      expect(status()).toHaveTextContent(/^report\.pdf adicionado\. 2 arquivos enviados\.$/)
    })

    it('joins a removal with the file that fails in the same update', async () => {
      const user = setup()

      const Holder = () => {
        const [files, setFiles] = useState<File[]>([photo, report])

        return <FileUpload label="Anexos" multiple value={files} onValueChange={setFiles} itemState={(file) => (files.length === 1 && file === report ? { status: 'error' } : { status: 'uploading' })} />
      }

      renderWithProviders(<Holder />)
      await user.click(screen.getByRole('button', { name: 'Remover photo.png' }))

      expect(status()).toHaveTextContent(/^photo\.png removido\. Não foi possível enviar report\.pdf\.$/)
    })

    it('joins a refusal with the file that finishes in the same update', async () => {
      const user = setup()

      const Holder = () => {
        const [files, setFiles] = useState<File[]>([photo])
        const [done, setDone] = useState(false)

        return <FileUpload label="Anexos" multiple accept="image/*" value={files} onValueChange={setFiles} onReject={() => setDone(true)} itemState={() => (done ? { status: 'done' } : { status: 'uploading' })} />
      }

      renderWithProviders(<Holder />)
      await user.upload(input(), notes)

      expect(status()).toHaveTextContent(/^notes\.txt não foi adicionado: este tipo de arquivo não é aceito\. photo\.png enviado\.$/)
    })

    it('does not repeat an earlier message when a later render brings another status', async () => {
      const user = setup()

      const Holder = () => {
        const [files, setFiles] = useState<File[]>([])
        const [done, setDone] = useState(false)

        return (
          <>
            <FileUpload label="Anexos" multiple value={files} onValueChange={setFiles} itemState={() => (done ? { status: 'done' } : { status: 'uploading' })} />
            <button type="button" onClick={() => setDone(true)}>
              Finish
            </button>
          </>
        )
      }

      renderWithProviders(<Holder />)
      await user.upload(input(), photo)

      expect(status()).toHaveTextContent(/^photo\.png adicionado\.$/)

      await user.click(screen.getByRole('button', { name: 'Finish' }))

      expect(status()).toHaveTextContent(/^photo\.png enviado\.$/)
    })

    it('says what was uploaded in the language of the labels prop', () => {
      renderWithProviders(<FileUpload label="Anexos" defaultValue={[photo]} labels={{ uploaded: (names) => `Listo: ${names.join(', ')}` }} itemState={() => ({ status: 'done' })} />)

      expect(status()).toHaveTextContent('Listo: photo.png')
    })
  })

  describe('the refusals under the area', () => {
    it('shows why a file was refused, outside any live region, below the area and also with the list hidden', async () => {
      const user = setup()
      const onReject = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" multiple hideList accept="image/*" maxSize={2000} maxFiles={1} onReject={onReject} />)
      await user.upload(input(), [photo, notes, big, new File(['a'], 'a.png', { type: 'image/png' })])

      const list = rejections() as HTMLElement
      const lines = within(list).getAllByRole('listitem').map((item) => item.textContent?.replace(/\s/g, ' '))

      expect(lines).toEqual(['notes.txt não foi adicionado: este tipo de arquivo não é aceito.', 'big.png não foi adicionado: é maior que 2 kB.', 'a.png não foi adicionado: só é permitido um arquivo.'])
      expect(list.closest('[aria-live]')).toBeNull()
      expect(list.closest('[role="status"], [role="alert"]')).toBeNull()
      expect(list).not.toHaveAttribute('aria-live')
      expect(zone().compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      expect(onReject).toHaveBeenCalledTimes(1)
      expect(status()).toHaveTextContent('notes.txt não foi adicionado: este tipo de arquivo não é aceito.')
    })

    it('says what was refused in the language of the provider and of the labels prop', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Files" accept="image/*" labels={{ rejectedType: (name) => `No: ${name}` }} />, { locale: en })
      await user.upload(input(), notes)

      expect(rejections()).toHaveTextContent('No: notes.txt')
    })

    it('is in the description of the input while it is there, after the helper text or the error', async () => {
      const user = setup()

      renderWithProviders(
        <>
          <FileUpload label="Com ajuda" helperText="Só imagens" accept="image/*" />
          <FileUpload label="Com erro" error="Escolha um arquivo" accept="image/*" id="erro" />
        </>
      )

      const [helped, failed] = [...document.querySelectorAll<HTMLInputElement>('input[type="file"]')] as [HTMLInputElement, HTMLInputElement]

      expect(helped).toHaveAccessibleDescription('Só imagens')

      await user.upload(helped, notes)
      await user.upload(failed, notes)

      expect(helped.getAttribute('aria-describedby')?.split(' ')).toEqual([document.querySelector('[data-slot="file-upload-helper"]')?.id, rejections()?.id])
      expect(helped).toHaveAccessibleDescription('Só imagens notes.txt não foi adicionado: este tipo de arquivo não é aceito.')
      expect(failed.getAttribute('aria-describedby')).toBe('erro-error erro-rejections')
    })

    it('describes the input by the refusals alone when there is no helper text', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" accept="image/*" />)

      expect(input()).not.toHaveAttribute('aria-describedby')

      await user.upload(input(), notes)

      expect(input().getAttribute('aria-describedby')).toBe(rejections()?.id)
    })

    it('goes away at the next choice, also when that choice has nothing refused', async () => {
      const user = setup()

      renderWithProviders(<FileUpload label="Anexos" multiple accept="image/*" helperText="Só imagens" />)
      await user.upload(input(), notes)

      expect(rejections()).toBeInTheDocument()

      await user.upload(input(), photo)

      expect(rejections()).toBeNull()
      expect(input().getAttribute('aria-describedby')).toBe(document.querySelector('[data-slot="file-upload-helper"]')?.id)
    })

    it('is replaced by the refusals of the next drop', async () => {
      renderWithProviders(<FileUpload label="Anexos" multiple accept="image/*" />)
      fireEvent.drop(zone(), dropOf(notes))

      expect(rejections()).toHaveTextContent('notes.txt')

      fireEvent.drop(zone(), dropOf(report))

      expect(rejections()).not.toHaveTextContent('notes.txt')
      expect(rejections()).toHaveTextContent('report.pdf')

      fireEvent.drop(zone(), dropOf(photo, photo))

      expect(rejections()).toBeNull()
    })

    it('stays when the dialog is cancelled', async () => {
      renderWithProviders(<FileUpload label="Anexos" accept="image/*" />)
      fireEvent.drop(zone(), dropOf(notes))
      fireEvent.change(input())

      expect(rejections()).toHaveTextContent('notes.txt')
    })

    it('goes away when the form is reset', async () => {
      const user = setup()

      renderWithProviders(
        <form>
          <FileUpload label="Anexos" accept="image/*" />
          <button type="reset">Limpar</button>
        </form>
      )
      await user.upload(input(), notes)

      expect(rejections()).toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Limpar' }))

      await waitFor(() => expect(rejections()).toBeNull())
      expect(input()).not.toHaveAttribute('aria-describedby')
    })

    it('is not drawn when nothing was refused, and keeps calling onReject as before', async () => {
      const user = setup()
      const onReject = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" accept="image/*" onReject={onReject} />)
      await user.upload(input(), photo)

      expect(rejections()).toBeNull()
      expect(onReject).not.toHaveBeenCalled()

      await user.upload(input(), notes)

      expect(onReject).toHaveBeenCalledTimes(1)
      expect(onReject).toHaveBeenCalledWith([{ file: notes, reason: 'type' }])
    })

    it('has no axe violations with the refusals', async () => {
      const user = setup()
      const { container } = renderWithProviders(<FileUpload label="Anexos" multiple accept="image/*" maxFiles={1} helperText="Só imagens" />)

      await user.upload(input(), [photo, notes, report])

      expect(rejections()).toBeInTheDocument()
      expect(await axe(container)).toHaveNoViolations()
    })
  })

  describe('the focus when a file leaves', () => {
    const Holder = ({ itemState, onRetry }: Pick<FileUploadProps, 'itemState' | 'onRetry'>) => {
      const [files, setFiles] = useState<File[]>([photo, report])

      return (
        <>
          <FileUpload label="Anexos" multiple value={files} onValueChange={setFiles} itemState={itemState} onRetry={onRetry} />
          <button type="button" onClick={() => setFiles(files.filter((file) => file !== photo))}>
            Drop photo
          </button>
          <button type="button" onClick={() => setFiles([])}>
            Drop all
          </button>
        </>
      )
    }

    it('moves to the input when the app takes out the file that has the focus', () => {
      renderWithProviders(<Holder />)
      screen.getByRole('button', { name: 'Remover photo.png' }).focus()
      fireEvent.click(screen.getByRole('button', { name: 'Drop photo' }))

      expect(screen.queryByRole('button', { name: 'Remover photo.png' })).not.toBeInTheDocument()
      expect(input()).toHaveFocus()
    })

    it('moves to the input when the focus was on the retry button of the file that leaves', () => {
      renderWithProviders(<Holder itemState={() => ({ status: 'error' })} onRetry={vi.fn()} />)
      screen.getByRole('button', { name: 'Tentar de novo: photo.png' }).focus()
      fireEvent.click(screen.getByRole('button', { name: 'Drop all' }))

      expect(screen.queryByRole('list')).not.toBeInTheDocument()
      expect(input()).toHaveFocus()
    })

    it('does not move when the focus was elsewhere', () => {
      renderWithProviders(<Holder />)

      const other = screen.getByRole('button', { name: 'Remover report.pdf' })

      other.focus()
      fireEvent.click(screen.getByRole('button', { name: 'Drop photo' }))

      expect(other).toHaveFocus()
      expect(input()).not.toHaveFocus()
    })

    it('does not move when the focus was on the page and a file leaves', () => {
      renderWithProviders(<Holder />)

      const trigger = screen.getByRole('button', { name: 'Drop photo' })

      trigger.focus()
      fireEvent.click(trigger)

      expect(trigger).toHaveFocus()
    })

    it('keeps the plan of the remove button for the file that the user removes', async () => {
      const user = setup()

      renderWithProviders(<Holder />)
      await user.click(screen.getByRole('button', { name: 'Remover photo.png' }))

      expect(screen.getByRole('button', { name: 'Remover report.pdf' })).toHaveFocus()
    })
  })

  describe('the queue of an upload to a bucket', () => {
    const Queue = ({ uploaded, limit, queue, onValueChange, onReject }: { uploaded: number; limit: number; queue: File[]; onValueChange: (files: File[]) => void; onReject: FileUploadProps['onReject'] }) => (
      <FileUpload label="Anexos" multiple value={queue} onValueChange={onValueChange} maxFiles={limit - uploaded} onReject={onReject} itemState={() => ({ status: 'uploading' })} />
    )

    it('limits the queue by the room that is left, and skips a file that is already in the queue', async () => {
      const user = setup()
      const onValueChange = vi.fn()
      const onReject = vi.fn()

      renderWithProviders(<Queue uploaded={1} limit={3} queue={[photo]} onValueChange={onValueChange} onReject={onReject} />)
      await user.upload(input(), [photo, report, notes])

      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(onValueChange).toHaveBeenCalledWith([photo, report])
      expect(onReject).toHaveBeenCalledWith([{ file: notes, reason: 'count' }])
      expect(rejections()).toHaveTextContent('notes.txt não foi adicionado: são permitidos no máximo 2 arquivos.')
    })

    it('has no room left when the files already uploaded fill the limit', async () => {
      const user = setup()
      const onValueChange = vi.fn()
      const onReject = vi.fn()

      renderWithProviders(<Queue uploaded={3} limit={3} queue={[]} onValueChange={onValueChange} onReject={onReject} />)
      await user.upload(input(), photo)

      expect(onValueChange).not.toHaveBeenCalled()
      expect(onReject).toHaveBeenCalledWith([{ file: photo, reason: 'count' }])
    })

    it('makes room again when a file leaves the queue because the app moved it elsewhere', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      const Holder = () => {
        const [queue, setQueue] = useState<File[]>([photo, report])

        return (
          <>
            <Queue uploaded={0} limit={2} queue={queue} onValueChange={(next) => { onValueChange(next); setQueue(next) }} onReject={vi.fn()} />
            <button type="button" onClick={() => setQueue([report])}>
              Finish photo
            </button>
          </>
        )
      }

      renderWithProviders(<Holder />)
      await user.upload(input(), notes)

      expect(onValueChange).not.toHaveBeenCalled()

      await user.click(screen.getByRole('button', { name: 'Finish photo' }))
      await user.upload(input(), later)

      expect(onValueChange).toHaveBeenCalledWith([report, later])
    })

    it('does not see a file that already left the queue, so the same file can be chosen again', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      renderWithProviders(<Queue uploaded={1} limit={3} queue={[]} onValueChange={onValueChange} onReject={vi.fn()} />)
      await user.upload(input(), photo)

      expect(onValueChange).toHaveBeenCalledWith([photo])
    })

    it('checks neither the room nor the duplicates against the queue when the value is always empty', async () => {
      const user = setup()
      const onValueChange = vi.fn()
      const onReject = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" multiple value={[]} onValueChange={onValueChange} maxFiles={2} onReject={onReject} hideList />)
      await user.upload(input(), [photo, report])
      await user.upload(input(), [photo, report])
      await user.upload(input(), [photo, report])

      expect(onValueChange).toHaveBeenCalledTimes(3)
      expect(onValueChange).toHaveBeenLastCalledWith([photo, report])
      expect(onReject).not.toHaveBeenCalled()
    })

    it('still limits a single choice by maxFiles when the value is always empty', async () => {
      const user = setup()
      const onValueChange = vi.fn()

      renderWithProviders(<FileUpload label="Anexos" multiple value={[]} onValueChange={onValueChange} maxFiles={1} hideList />)
      await user.upload(input(), [photo, report])

      expect(onValueChange).toHaveBeenCalledWith([photo])
    })
  })

  describe('accessibility', () => {
    it.each(['queued', 'uploading', 'done', 'error'] as const)('has no axe violations in a list with the status %s', async (kind) => {
      const { container } = renderWithProviders(<FileUpload label="Anexos" multiple defaultValue={[photo, report]} onRetry={vi.fn()} itemState={() => ({ status: kind, progress: kind === 'uploading' ? 30 : undefined, message: kind === 'error' ? 'Caiu' : undefined })} />)

      expect(await axe(container)).toHaveNoViolations()
    })

    it('has no axe violations when the bar is indeterminate, when the field is disabled and when the retry is there', async () => {
      const { container } = renderWithProviders(
        <>
          <FileUpload label="Um" defaultValue={[photo]} itemState={() => ({ status: 'uploading' })} />
          <FileUpload label="Dois" disabled defaultValue={[report]} onRetry={vi.fn()} itemState={() => ({ status: 'error' })} />
        </>
      )

      expect(await axe(container)).toHaveNoViolations()
    })
  })
})
