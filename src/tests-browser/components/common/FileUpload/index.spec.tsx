import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { useState } from 'react'

import { FileUpload } from '@components/common/FileUpload/index.tsx'
import { Input } from '@components/common/Input/index.tsx'
import UIProvider from '@components/uiProvider/index.tsx'
import { ptBR } from '@locales/ptBR.ts'
import { contrastRatio } from '@styles/theme/contrast.ts'
import { unlessWebkit } from '../../../support/browserSkips.ts'
import { accessibilityViolations } from '../../../support/axe.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { at, becomes, hooked, onRoot, part } from '../../../support/hookProbes.ts'
import { setForcedColors } from '../../../support/media.ts'
import { waitForSettled } from '../../../support/settle.ts'

import type { FileUploadItemState } from '@components/common/FileUpload/types.ts'
import type { ReactElement } from 'react'

const hello = () => new File(['hello'], 'hello.txt', { type: 'text/plain' })

const photo = () => new File(['photo'], 'photo.png', { type: 'image/png' })

const report = () => new File(['report'], 'report.pdf', { type: 'application/pdf' })

const longName = `${'relatorio-trimestral-'.repeat(6)}final.pdf`

const input = () => document.querySelector<HTMLInputElement>('input[type="file"]') as HTMLInputElement

const zone = () => part('file-upload-dropzone')

const prompt = () => part('file-upload-prompt')

const names = () => [...document.querySelectorAll('[data-slot="file-upload-item-name"]')].map((item) => item.textContent)

const chosen = () => Array.from(input().files ?? []).map((file) => file.name)

const rect = (element: Element | null | undefined) => (element as Element).getBoundingClientRect()

const remove = (name: string) => document.querySelector<HTMLButtonElement>(`[data-slot="file-upload-item-remove"][aria-label="Remover ${name}"]`) as HTMLButtonElement

const transferOf = (...files: File[]) => {
  const transfer = new DataTransfer()

  for (const file of files) transfer.items.add(file)

  return transfer
}

const drag = (type: string, target: Element, transfer: DataTransfer, relatedTarget: Element | null = null) => target.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: transfer, relatedTarget }))

const drop = (...files: File[]) => {
  const transfer = transferOf(...files)

  drag('dragenter', zone(), transfer)
  drag('dragover', zone(), transfer)

  return drag('drop', zone(), transfer)
}

const colorOf = (token: string) => {
  const probe = document.createElement('i')

  probe.style.color = `var(${token})`
  document.body.append(probe)

  const color = getComputedStyle(probe).color

  probe.remove()

  return color
}

const sizeOf = (token: string) => {
  const probe = document.createElement('i')

  probe.style.cssText = `display: block; inline-size: var(${token})`
  document.body.append(probe)

  const size = getComputedStyle(probe).width

  probe.remove()

  return size
}

const paint = () => {
  document.body.style.backgroundColor = 'var(--enchase-color-background)'
  document.body.style.color = 'var(--enchase-color-text-primary)'
}

const allStates = (file: File): FileUploadItemState | undefined =>
  ({ 'hello.txt': { status: 'queued' }, 'photo.png': { status: 'uploading', progress: 40 }, 'report.pdf': { status: 'done' }, 'notes.md': { status: 'error', message: 'A conexão caiu no meio do envio' } } as const)[file.name as 'hello.txt']

const notes = () => new File(['notes'], 'notes.md', { type: 'text/markdown' })

const retry = (name: string) => document.querySelector<HTMLButtonElement>(`[data-slot="file-upload-item-retry"][aria-label="Tentar de novo: ${name}"]`) as HTMLButtonElement

const Leaving = ({ files }: { files: File[] }) => {
  const [list, setList] = useState(files)

  return (
    <>
      <FileUpload label="Anexos" multiple value={list} onValueChange={setList} onRetry={() => undefined} itemState={() => ({ status: 'error' })} />
      <button id="leave" type="button" onClick={() => setList(list.slice(1))}>
        Tirar o primeiro
      </button>
    </>
  )
}

const stage = (ui: ReactElement, width = 360) => <div style={{ display: 'grid', gap: 24, padding: 24, inlineSize: width }}>{ui}</div>

const rtl = (ui: ReactElement) => (
  <div dir="rtl">
    <UIProvider locale={{ ...ptBR, dir: 'rtl' }} motion={{ mode: 'never' }}>
      {ui}
    </UIProvider>
  </div>
)

afterEach(async () => {
  document.documentElement.removeAttribute('style')
  await setForcedColors('none')
  await page.viewport(1280, 800)
})

describe('dropping files on the FileUpload in a real browser', () => {
  it('takes the files that are dropped on the area, with their names, sizes and contents', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" multiple />))
    drop(hello(), photo())

    await expect.poll(names).toEqual(['hello.txt', 'photo.png'])
    expect(await (input().files?.[0] as File).text()).toBe('hello')
    expect([...document.querySelectorAll('[data-slot="file-upload-item-size"]')].map((item) => item.textContent?.replace(/\s/g, ' '))).toEqual(['5 B', '5 B'])
  })

  it('keeps the browser from opening a file that is dropped', () => {
    renderInBrowser(stage(<FileUpload label="Anexos" />))

    const transfer = transferOf(hello())

    expect(drag('dragover', zone(), transfer)).toBe(false)
    expect(drag('drop', zone(), transfer)).toBe(false)
  })

  it('refuses by type, size and count with the same rules as the dialog', async () => {
    const rejected: string[] = []

    renderInBrowser(stage(<FileUpload label="Anexos" multiple accept="image/*" maxSize={4} maxFiles={1} onReject={(rejections) => rejected.push(...rejections.map(({ file, reason }) => `${file.name}:${reason}`))} />))
    drop(report(), photo(), new File(['abc'], 'a.png', { type: 'image/png' }), new File(['abc'], 'b.png', { type: 'image/png' }))

    await expect.poll(names).toEqual(['a.png'])
    expect(rejected).toEqual(['report.pdf:type', 'photo.png:size', 'b.png:count'])
    expect(chosen()).toEqual(['a.png'])
  })

  it('turns data-dragging on over the area and off after it leaves', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" />))

    const transfer = transferOf(hello())

    drag('dragenter', zone(), transfer)
    await expect.poll(() => zone().hasAttribute('data-dragging')).toBe(true)

    drag('dragleave', zone(), transfer)
    await expect.poll(() => zone().hasAttribute('data-dragging')).toBe(false)
  })

  it('keeps data-dragging on while the file goes from the area to its children and back, and turns it off at the end', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" />))

    const transfer = transferOf(hello())
    const children = [input(), part('file-upload-icon'), prompt()]

    drag('dragenter', zone(), transfer)

    for (const child of children) {
      drag('dragenter', child, transfer, zone())
      drag('dragleave', zone(), transfer, child)
      await expect.poll(() => zone().hasAttribute('data-dragging')).toBe(true)
      drag('dragenter', zone(), transfer, child)
      drag('dragleave', child, transfer, zone())
      await expect.poll(() => zone().hasAttribute('data-dragging')).toBe(true)
    }

    drag('dragleave', zone(), transfer)
    await expect.poll(() => zone().hasAttribute('data-dragging')).toBe(false)
  })

  it('turns data-dragging off when the files are dropped', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" />))
    drag('dragenter', input(), transferOf(hello()))
    await expect.poll(() => zone().hasAttribute('data-dragging')).toBe(true)
    drop(hello())

    await expect.poll(() => zone().hasAttribute('data-dragging')).toBe(false)
    await expect.poll(names).toEqual(['hello.txt'])
  })

  it('does not turn data-dragging on for text that is dragged, nor when it is disabled', async () => {
    renderInBrowser(
      stage(
        <>
          <FileUpload label="Anexos" />
          <FileUpload label="Fechado" disabled />
        </>
      )
    )

    const text = new DataTransfer()

    text.setData('text/plain', 'hello')
    drag('dragenter', zone(), text)
    drag('dragenter', part('file-upload-dropzone', 1), transferOf(hello()))
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(zone().hasAttribute('data-dragging')).toBe(false)
    expect(part('file-upload-dropzone', 1).hasAttribute('data-dragging')).toBe(false)
  })

  it('ignores the files dropped on a disabled field and still keeps the browser from opening them', async () => {
    renderInBrowser(stage(<FileUpload label="Fechado" disabled />))

    const transfer = transferOf(hello())

    drag('dragenter', zone(), transfer)

    expect(drag('dragover', zone(), transfer)).toBe(false)
    expect(drag('drop', zone(), transfer)).toBe(false)
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(document.querySelector('[data-slot="file-upload-list"]')).toBeNull()
    expect(chosen()).toEqual([])
  })

  it('draws the area as it is dragged over, in the primary colors, with a legible prompt', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" />))
    await waitForSettled(() => document.body)

    const resting = getComputedStyle(zone()).backgroundColor

    drag('dragenter', zone(), transferOf(hello()))

    await becomes(zone, 'border-top-color', colorOf('--enchase-color-primary'))
    await waitForSettled(zone)

    const style = getComputedStyle(zone())

    expect(style.backgroundColor).toBe(colorOf('--enchase-color-primary-container'))
    expect(style.backgroundColor).not.toBe(resting)
    expect(getComputedStyle(prompt()).color).toBe(colorOf('--enchase-color-on-primary-container'))
    expect(contrastRatio(getComputedStyle(prompt()).color, style.backgroundColor)).toBeGreaterThanOrEqual(4.5)
  })
})

describe('the native input of the FileUpload in a real browser', () => {
  it('has its files in line with the value after files are dropped and after one is removed', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" name="files" multiple />))
    drop(hello(), photo())

    await expect.poll(chosen).toEqual(['hello.txt', 'photo.png'])

    await userEvent.click(remove('hello.txt'))

    await expect.poll(names).toEqual(['photo.png'])
    expect(chosen()).toEqual(['photo.png'])

    await userEvent.click(remove('photo.png'))

    await expect.poll(chosen).toEqual([])
    expect(input().value).toBe('')
  })

  it('has its files in line with the value after a choice that adds to the list', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" name="files" multiple />))
    drop(hello())
    await expect.poll(chosen).toEqual(['hello.txt'])
    await userEvent.upload(input(), photo())

    await expect.poll(names).toEqual(['hello.txt', 'photo.png'])
    expect(chosen()).toEqual(['hello.txt', 'photo.png'])
  })

  it('has only the new file after a choice that replaces the file', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" name="files" />))
    await userEvent.upload(input(), hello())
    await expect.poll(chosen).toEqual(['hello.txt'])
    await userEvent.upload(input(), photo())

    await expect.poll(names).toEqual(['photo.png'])
    expect(chosen()).toEqual(['photo.png'])
  })

  it('takes back a file that the dialog added and the rules refused', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" name="files" accept="image/*" />))
    await userEvent.upload(input(), hello())

    await expect.poll(chosen).toEqual([])
    expect(document.querySelector('[data-slot="file-upload-list"]')).toBeNull()
  })

  it('sends the files of the value with the form, with their names and contents', async () => {
    renderInBrowser(
      stage(
        <form id="send">
          <FileUpload label="Anexos" name="files" multiple />
        </form>
      )
    )
    drop(hello(), photo())
    await expect.poll(chosen).toEqual(['hello.txt', 'photo.png'])

    const sent = new FormData(document.getElementById('send') as HTMLFormElement).getAll('files') as File[]

    expect(sent.map((file) => file.name)).toEqual(['hello.txt', 'photo.png'])
    expect(await sent[0]?.text()).toBe('hello')
    expect(await sent[1]?.text()).toBe('photo')

    await userEvent.click(remove('hello.txt'))
    await expect.poll(names).toEqual(['photo.png'])

    expect((new FormData(document.getElementById('send') as HTMLFormElement).getAll('files') as File[]).map((file) => file.name)).toEqual(['photo.png'])
  })

  it('sends the files with a form that is elsewhere on the page, through the form attribute', async () => {
    renderInBrowser(
      <>
        <form id="elsewhere" />
        {stage(<FileUpload label="Anexos" name="files" form="elsewhere" />)}
      </>
    )
    drop(hello())
    await expect.poll(chosen).toEqual(['hello.txt'])

    expect((new FormData(document.getElementById('elsewhere') as HTMLFormElement).getAll('files') as File[]).map((file) => file.name)).toEqual(['hello.txt'])
  })

  it('sends nothing when it is disabled', async () => {
    renderInBrowser(
      stage(
        <form id="send">
          <FileUpload label="Anexos" name="files" disabled defaultValue={[hello()]} />
        </form>
      )
    )
    await expect.poll(chosen).toEqual(['hello.txt'])

    expect(new FormData(document.getElementById('send') as HTMLFormElement).has('files')).toBe(false)
  })

  it('makes a required field valid once there is a file, and invalid again when it is removed', async () => {
    renderInBrowser(
      stage(
        <form id="send">
          <FileUpload label="Anexos" name="files" required />
        </form>
      )
    )

    const form = document.getElementById('send') as HTMLFormElement

    expect(form.checkValidity()).toBe(false)

    drop(hello())
    await expect.poll(() => form.checkValidity()).toBe(true)

    await userEvent.click(remove('hello.txt'))
    await expect.poll(() => form.checkValidity()).toBe(false)
  })

  it('gives the form back its default files when it is reset, and carries them in the input again', async () => {
    renderInBrowser(
      stage(
        <form id="send">
          <FileUpload label="Anexos" name="files" multiple defaultValue={[hello()]} />
          <button type="reset">Limpar</button>
        </form>
      )
    )
    await expect.poll(chosen).toEqual(['hello.txt'])
    drop(photo())
    await expect.poll(names).toEqual(['hello.txt', 'photo.png'])
    await userEvent.click(page.getByRole('button', { name: 'Limpar' }))

    await expect.poll(names).toEqual(['hello.txt'])
    await expect.poll(chosen).toEqual(['hello.txt'])
  })

  it('keeps the default files in the input when the form is reset without a change', async () => {
    renderInBrowser(
      stage(
        <form id="send">
          <FileUpload label="Anexos" name="files" defaultValue={[hello()]} />
          <button type="reset">Limpar</button>
        </form>
      )
    )
    await expect.poll(chosen).toEqual(['hello.txt'])
    await userEvent.click(page.getByRole('button', { name: 'Limpar' }))
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(names()).toEqual(['hello.txt'])
    expect(chosen()).toEqual(['hello.txt'])
  })

  it('opens the dialog with Enter and with Space, from the keyboard, as the native input does', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" />))

    let clicks = 0

    input().addEventListener('click', (event) => {
      clicks += 1
      event.preventDefault()
    })
    await userEvent.tab()

    expect(document.activeElement).toBe(input())

    await userEvent.keyboard('{Enter}')
    await expect.poll(() => clicks).toBe(1)

    await userEvent.keyboard(' ')
    await expect.poll(() => clicks).toBe(2)
  })

  it('is hit by a click anywhere in the area, so the whole area opens the dialog', () => {
    renderInBrowser(stage(<FileUpload label="Anexos" />))

    const box = rect(zone())

    for (const [x, y] of [
      [box.left + 8, box.top + 8],
      [box.right - 8, box.top + 8],
      [box.left + 8, box.bottom - 8],
      [box.right - 8, box.bottom - 8],
      [(box.left + box.right) / 2, (box.top + box.bottom) / 2]
    ] as const)
      expect(document.elementFromPoint(x, y)).toBe(input())
  })
})

describe('the focus of the FileUpload in a real browser', () => {
  it('draws the ring on the area, not on the invisible input, when the input is reached with the keyboard', async () => {
    renderInBrowser(
      stage(
        <>
          <FileUpload label="Anexos" />
          <button type="button">Depois</button>
        </>
      )
    )
    await waitForSettled(() => document.body)

    expect(getComputedStyle(zone()).outlineStyle).toBe('none')

    await userEvent.tab()

    expect(document.activeElement).toBe(input())

    const style = getComputedStyle(zone())

    expect(style.outlineStyle).toBe('solid')
    expect(style.outlineWidth).toBe('2px')
    expect(style.outlineColor).toBe(colorOf('--enchase-color-primary'))
    expect(style.outlineOffset).toBe('2px')

    await userEvent.tab()

    expect(document.activeElement).toHaveTextContent('Depois')
    expect(getComputedStyle(zone()).outlineStyle).toBe('none')
  })

  it('draws no ring while the field is disabled, and the input is skipped by the keyboard', async () => {
    renderInBrowser(stage(<FileUpload label="Fechado" disabled />))
    await userEvent.tab()

    expect(document.activeElement).not.toBe(input())
    expect(getComputedStyle(zone()).outlineStyle).toBe('none')
  })

  it('moves the focus to the next remove button, to the previous one at the end, and to the input when nothing is left', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" multiple defaultValue={[hello(), photo(), report()]} />))
    await userEvent.click(remove('hello.txt'))

    await expect.poll(() => document.activeElement).toBe(remove('photo.png'))

    await userEvent.click(remove('report.pdf'))

    await expect.poll(() => document.activeElement).toBe(remove('photo.png'))

    await userEvent.click(remove('photo.png'))

    await expect.poll(() => document.activeElement).toBe(input())
  })

  it('removes with the keyboard and shows the ring on the area when the focus lands on the input', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" defaultValue={[hello()]} />))
    await userEvent.tab()
    await userEvent.tab()

    expect(document.activeElement).toBe(remove('hello.txt'))
    expect(remove('hello.txt').matches(':focus-visible')).toBe(true)

    await userEvent.keyboard('{Enter}')

    await expect.poll(() => document.activeElement).toBe(input())
    await expect.poll(() => getComputedStyle(zone()).outlineStyle).toBe('solid')
  })
})

describe('the focus of the state of the FileUpload in a real browser', () => {
  it('puts the focus on the remove button of the same item when the retry is pressed, and the button is gone when the app starts again', async () => {
    const Holder = () => {
      const [again, setAgain] = useState(false)

      return <FileUpload label="Anexos" multiple defaultValue={[hello(), photo()]} onRetry={() => setAgain(true)} itemState={(file) => (file.name === 'hello.txt' && !again ? { status: 'error' } : { status: 'uploading' })} />
    }

    renderInBrowser(stage(<Holder />))
    await userEvent.click(retry('hello.txt'))

    await expect.poll(() => document.activeElement).toBe(remove('hello.txt'))
    expect(document.querySelector('[data-slot="file-upload-item-retry"]')).toBeNull()
  })

  it('puts the focus on the input when the app takes out the item that had it, and leaves it alone when it was elsewhere', async () => {
    renderInBrowser(stage(<Leaving files={[hello(), photo()]} />))
    remove('hello.txt').focus()

    expect(document.activeElement).toBe(remove('hello.txt'))

    document.getElementById('leave')?.click()

    await expect.poll(() => names()).toEqual(['photo.png'])
    expect(document.activeElement).toBe(input())

    remove('photo.png').focus()
    document.getElementById('leave')?.click()

    await expect.poll(() => names()).toEqual([])
    expect(document.activeElement).toBe(input())
  })

  it('does not move the focus when the item that leaves was not the one that had it', async () => {
    renderInBrowser(stage(<Leaving files={[hello(), photo()]} />))
    remove('photo.png').focus()
    document.getElementById('leave')?.click()

    await expect.poll(() => names()).toEqual(['photo.png'])
    expect(document.activeElement).toBe(remove('photo.png'))
  })

  it('does not move the focus when it was on the page', async () => {
    renderInBrowser(stage(<Leaving files={[hello(), photo()]} />))

    const trigger = document.getElementById('leave') as HTMLElement

    trigger.focus()
    trigger.click()

    await expect.poll(() => names()).toEqual(['photo.png'])
    expect(document.activeElement).toBe(trigger)
  })
})

describe('the look of the state of the FileUpload in a real browser', () => {
  const withStates = (width = 360) =>
    stage(<FileUpload label="Anexos" multiple defaultValue={[hello(), photo(), report(), notes()]} onRetry={() => undefined} itemState={allStates} />, width)

  it('draws a progress bar that is visible and as full as the progress says, below the name of the file', async () => {
    renderInBrowser(withStates())
    await waitForSettled(() => document.body)

    const item = document.querySelectorAll('[data-slot="file-upload-item"]')[1] as HTMLElement
    const track = item.querySelector('[data-slot="progress-track"]') as HTMLElement
    const indicator = item.querySelector('[data-slot="progress-indicator"]') as HTMLElement

    expect(rect(track).height).toBeGreaterThan(0)
    expect(rect(track).width).toBeGreaterThan(100)
    expect(rect(indicator).width).toBeGreaterThan(0)
    expect(Math.abs(rect(indicator).width / rect(track).width - 0.4)).toBeLessThan(0.02)
    expect(getComputedStyle(indicator).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(rect(track).top).toBeGreaterThanOrEqual(rect(item.querySelector('[data-slot="file-upload-item-name"]')).bottom - 0.5)
    expect(rect(track).right).toBeLessThanOrEqual(rect(item).right)
  })

  it('writes the message of an error in the error color, with the retry button after it', async () => {
    renderInBrowser(withStates())
    await waitForSettled(() => document.body)

    expect(getComputedStyle(part('file-upload-item-message')).color).toBe(colorOf('--enchase-color-error'))
    expect(rect(part('file-upload-item-message')).right).toBeLessThanOrEqual(rect(retry('notes.md')).left + 0.5)
    expect(rect(retry('notes.md')).width).toBeGreaterThanOrEqual(24)
    expect(rect(retry('notes.md')).height).toBeGreaterThanOrEqual(24)
    expect(getComputedStyle(retry('notes.md')).cursor).toBe('pointer')
  })

  it('draws the done state in the success color and the queued one in the secondary color', async () => {
    renderInBrowser(withStates())
    await waitForSettled(() => document.body)

    const states = [...document.querySelectorAll('[data-slot="file-upload-item-state"]')]

    expect(getComputedStyle(states[0] as Element).color).toBe(colorOf('--enchase-color-text-secondary'))
    expect(getComputedStyle(states[2] as Element).color).toBe(colorOf('--enchase-color-success'))
  })

  it('dims the retry button and shows the not-allowed cursor when the field is disabled', async () => {
    renderInBrowser(stage(<FileUpload label="Fechado" disabled defaultValue={[notes()]} onRetry={() => undefined} itemState={allStates} />))
    await waitForSettled(() => document.body)

    expect(retry('notes.md')).toBeDisabled()
    expect(getComputedStyle(retry('notes.md')).cursor).toBe('not-allowed')
    expect(getComputedStyle(retry('notes.md')).color).toBe(colorOf('--enchase-color-text-disabled'))
  })

  it('draws the refusals below the area in the error color, as long as they last', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" multiple accept="image/*" helperText="Imagens" />))
    await userEvent.upload(input(), [hello(), report()])

    await expect.poll(() => part('file-upload-rejections')).toBeTruthy()

    const lines = [...part('file-upload-rejections').querySelectorAll('li')]

    expect(lines).toHaveLength(2)
    expect(rect(part('file-upload-rejections')).top).toBeGreaterThanOrEqual(rect(zone()).bottom)
    expect(rect(part('file-upload-rejections')).bottom).toBeLessThanOrEqual(rect(part('file-upload-helper')).top + 0.5)
    expect(getComputedStyle(lines[0] as Element).color).toBe(colorOf('--enchase-color-error'))
    expect(getComputedStyle(part('file-upload-rejections')).listStyleType).toBe('none')
  })

  it('reads the hooks of the state, of the retry button and of the refusals', () => {
    hooked(
      [
        ['--enchase-file-upload-item-state-font-size', '1.125rem', at('file-upload-item-state', 1), 'font-size', '18px'],
        ['--enchase-file-upload-item-state-color', 'rgb(1, 2, 3)', at('file-upload-item-state', 0), 'color'],
        ['--enchase-file-upload-item-state-color-done', 'rgb(4, 5, 6)', at('file-upload-item-state', 2), 'color'],
        ['--enchase-file-upload-item-state-gap', '1.5rem', at('file-upload-item-state', 2), 'column-gap', '24px'],
        ['--enchase-file-upload-item-state-padding-block-end', '1rem', at('file-upload-item-state', 2), 'padding-bottom', '16px'],
        ['--enchase-file-upload-item-state-color-error', 'rgb(7, 8, 9)', at('file-upload-item-message'), 'color'],
        ['--enchase-file-upload-item-retry-color', 'rgb(10, 11, 12)', at('file-upload-item-retry'), 'color'],
        ['--enchase-file-upload-item-retry-radius', '0.5rem', at('file-upload-item-retry'), 'border-top-left-radius', '8px'],
        ['--enchase-file-upload-item-retry-font-weight', '800', at('file-upload-item-retry'), 'font-weight'],
        ['--enchase-file-upload-item-retry-padding-inline', '1rem', at('file-upload-item-retry'), 'padding-left', '16px']
      ],
      withStates()
    )
  })

  it('reads the hooks of the error and of the field for the refusals', async () => {
    onRoot({ '--enchase-file-upload-error-font-size': '1.375rem', '--enchase-input-error-color': 'rgb(13, 14, 15)', '--enchase-input-gap': '1.5rem' })
    renderInBrowser(stage(<FileUpload label="Anexos" multiple accept="image/*" />))
    await userEvent.upload(input(), [hello(), report()])

    await expect.poll(() => part('file-upload-rejections')).toBeTruthy()

    const line = part('file-upload-rejections').querySelector('li') as HTMLElement

    expect(getComputedStyle(line).fontSize).toBe('22px')
    expect(getComputedStyle(line).color).toBe('rgb(13, 14, 15)')
    expect(getComputedStyle(part('file-upload-rejections')).rowGap).toBe('24px')
  })
})

describe('the look of the FileUpload in a real browser', () => {
  it('draws a dashed area that is two Inputs tall at least, with the corners of the fields', async () => {
    renderInBrowser(
      stage(
        <>
          <Input label="Nome" />
          <FileUpload label="Anexos" />
        </>
      )
    )
    await waitForSettled(() => document.body)

    const style = getComputedStyle(zone())
    const radius = getComputedStyle(part('input-outline')).borderTopLeftRadius

    expect(style.borderTopStyle).toBe('dashed')
    expect(style.borderTopWidth).toBe('1px')
    expect(rect(zone()).height).toBeGreaterThanOrEqual(rect(part('input-outline')).height * 2 - 1)
    expect(style.borderTopLeftRadius).toBe(radius)
    expect(style.cursor).toBe('pointer')
    expect(getComputedStyle(input()).cursor).toBe('pointer')
    expect(getComputedStyle(input()).opacity).toBe('0')
  })

  it('stacks the label above the area, as the stacked label of the other fields does', () => {
    renderInBrowser(stage(<FileUpload label="Anexos" helperText="Até 2 MB" />))

    expect(rect(part('file-upload-label')).bottom).toBeLessThanOrEqual(rect(zone()).top)
    expect(rect(part('file-upload-helper')).top).toBeGreaterThanOrEqual(rect(zone()).bottom)
  })

  it('draws the required mark after the label in the error color', () => {
    renderInBrowser(stage(<FileUpload label="Anexos" required />))

    expect(getComputedStyle(part('file-upload-required'), '::after').content).toBe('"*"')
    expect(getComputedStyle(part('file-upload-required')).color).toBe(colorOf('--enchase-color-error'))
  })

  it('paints the border in the error color, also when the area is hovered', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" error="Escolha um arquivo" />))
    await waitForSettled(() => document.body)

    expect(getComputedStyle(zone()).borderTopColor).toBe(colorOf('--enchase-color-error'))

    await userEvent.hover(zone())
    await waitForSettled(zone)

    expect(getComputedStyle(zone()).borderTopColor).toBe(colorOf('--enchase-color-error'))
  })

  it('tints the area when the pointer is over it', async () => {
    renderInBrowser(stage(<FileUpload label="Anexos" />))
    await waitForSettled(() => document.body)

    expect(getComputedStyle(zone()).backgroundColor).toBe('rgba(0, 0, 0, 0)')

    await userEvent.hover(zone())

    await becomes(zone, 'background-color', /^(?!rgba\(0, 0, 0, 0\))/)
  })

  it('dims the area and the list and shows the not-allowed cursor when it is disabled', async () => {
    renderInBrowser(stage(<FileUpload label="Fechado" disabled defaultValue={[hello()]} />))
    await waitForSettled(() => document.body)

    expect(getComputedStyle(zone()).cursor).toBe('not-allowed')
    expect(getComputedStyle(input()).cursor).toBe('not-allowed')
    expect(getComputedStyle(prompt()).color).toBe(colorOf('--enchase-color-text-disabled'))
    expect(getComputedStyle(remove('hello.txt')).cursor).toBe('not-allowed')
    expect(remove('hello.txt')).toBeDisabled()
  })

  it('keeps the remove button at least 24 px wide and tall, and as big as the hit size of the fields', () => {
    renderInBrowser(stage(<FileUpload label="Anexos" defaultValue={[hello()]} />))

    expect(rect(remove('hello.txt')).width).toBeGreaterThanOrEqual(24)
    expect(rect(remove('hello.txt')).height).toBeGreaterThanOrEqual(24)
    expect(rect(remove('hello.txt')).width).toBe(parseFloat(sizeOf('--enchase-hit-size')))
    expect(rect(remove('hello.txt')).height).toBe(parseFloat(sizeOf('--enchase-hit-size')))
  })

  it('puts the size and the remove button after the name, and the list below the area', () => {
    renderInBrowser(stage(<FileUpload label="Anexos" defaultValue={[hello()]} />))

    expect(rect(part('file-upload-item-name')).right).toBeLessThanOrEqual(rect(part('file-upload-item-size')).left + 0.5)
    expect(rect(part('file-upload-item-size')).right).toBeLessThanOrEqual(rect(remove('hello.txt')).left + 0.5)
    expect(rect(part('file-upload-list')).top).toBeGreaterThanOrEqual(rect(zone()).bottom)
  })

  it('reads its hooks', () => {
    hooked(
      [
        ['--enchase-file-upload-dropzone-min-height', '10rem', at('file-upload-dropzone'), 'min-height', '160px'],
        ['--enchase-file-upload-dropzone-padding-block', '3rem', at('file-upload-dropzone'), 'padding-top', '48px'],
        ['--enchase-file-upload-dropzone-padding-inline', '2rem', at('file-upload-dropzone'), 'padding-left', '32px'],
        ['--enchase-file-upload-dropzone-gap', '1.5rem', at('file-upload-dropzone'), 'row-gap', '24px'],
        ['--enchase-file-upload-dropzone-radius', '2rem', at('file-upload-dropzone'), 'border-top-left-radius', '32px'],
        ['--enchase-file-upload-dropzone-border-color', 'rgb(1, 2, 3)', at('file-upload-dropzone'), 'border-top-color'],
        ['--enchase-file-upload-dropzone-background', 'rgb(4, 5, 6)', at('file-upload-dropzone'), 'background-color'],
        ['--enchase-file-upload-icon-color', 'rgb(7, 8, 9)', at('file-upload-icon'), 'color'],
        ['--enchase-file-upload-prompt-color', 'rgb(10, 11, 12)', at('file-upload-prompt'), 'color'],
        ['--enchase-file-upload-prompt-font-size', '1.25rem', at('file-upload-prompt'), 'font-size', '20px'],
        ['--enchase-file-upload-prompt-font-weight', '700', at('file-upload-prompt'), 'font-weight'],
        ['--enchase-file-upload-list-gap', '1rem', at('file-upload-list'), 'row-gap', '16px'],
        ['--enchase-file-upload-item-border-color', 'rgb(13, 14, 15)', at('file-upload-item'), 'border-top-color'],
        ['--enchase-file-upload-item-padding-block', '1rem', at('file-upload-item'), 'padding-top', '16px'],
        ['--enchase-file-upload-item-padding-inline', '1.5rem', at('file-upload-item'), 'padding-left', '24px'],
        ['--enchase-file-upload-item-radius', '1.25rem', at('file-upload-item'), 'border-top-left-radius', '20px'],
        ['--enchase-file-upload-item-gap', '1.25rem', at('file-upload-item'), 'column-gap', '20px'],
        ['--enchase-file-upload-item-name-color', 'rgb(16, 17, 18)', at('file-upload-item-name'), 'color'],
        ['--enchase-file-upload-item-name-font-size', '1.125rem', at('file-upload-item-name'), 'font-size', '18px'],
        ['--enchase-file-upload-item-size-color', 'rgb(19, 20, 21)', at('file-upload-item-size'), 'color'],
        ['--enchase-file-upload-item-size-font-size', '1rem', at('file-upload-item-size'), 'font-size', '16px'],
        ['--enchase-file-upload-item-remove-color', 'rgb(22, 23, 24)', at('file-upload-item-remove'), 'color'],
        ['--enchase-file-upload-item-remove-radius', '0.5rem', at('file-upload-item-remove'), 'border-top-left-radius', '8px'],
        ['--enchase-file-upload-error-font-size', '1.125rem', at('file-upload-error'), 'font-size', '18px'],
        ['--enchase-file-upload-helper-font-size', '1.125rem', at('file-upload-helper'), 'font-size', '18px']
      ],
      stage(
        <>
          <FileUpload label="Anexos" defaultValue={[hello()]} helperText="Ajuda" />
          <FileUpload label="Com erro" error="Errado" />
        </>
      )
    )
  })

  it('reads the hooks of the other fields where it has none, so that it keeps the look of a field', () => {
    hooked(
      [
        ['--enchase-input-error-font-weight', '900', at('file-upload-error'), 'font-weight'],
        ['--enchase-input-helper-font-size', '1.375rem', at('file-upload-helper'), 'font-size', '22px'],
        ['--enchase-input-gap', '1.5rem', at('file-upload'), 'row-gap', '24px']
      ],
      stage(
        <>
          <FileUpload label="Anexos" helperText="Ajuda" />
          <FileUpload label="Com erro" error="Errado" />
        </>
      )
    )
  })
})

describe('the layout of the FileUpload in a real browser', () => {
  it('does not scroll sideways in a container of 320 px, with a long name, a long prompt and a long error', async () => {
    await page.viewport(320, 640)
    document.body.style.margin = '0'
    renderInBrowser(
      <div data-testid="box" style={{ inlineSize: 320, overflow: 'auto' }}>
        <FileUpload
          label="Anexos do relatório trimestral da diretoria"
          fullWidth
          multiple
          required
          helperText={`Ajuda ${'comprida '.repeat(12)}`}
          error={`Erro ${'comprido '.repeat(12)}`}
          labels={{ prompt: `Arraste ${'os arquivos do trimestre '.repeat(5)}ou clique` }}
          defaultValue={[new File(['a'], longName, { type: 'application/pdf' }), new File(['b'], 'supercalifragilisticexpialidocious'.repeat(3), { type: 'text/plain' })]}
        />
      </div>
    )

    const box = document.querySelector<HTMLElement>('[data-testid="box"]') as HTMLElement
    const bounds = rect(box)

    expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)

    for (const name of ['file-upload', 'file-upload-dropzone', 'file-upload-prompt', 'file-upload-list', 'file-upload-error'])
      expect(rect(part(name)).right, name).toBeLessThanOrEqual(bounds.right + 0.5)

    for (const item of document.querySelectorAll('[data-slot="file-upload-item"]')) {
      expect(rect(item).right).toBeLessThanOrEqual(bounds.right + 0.5)
      expect(rect(item).left).toBeGreaterThanOrEqual(bounds.left - 0.5)
    }

    for (const name of document.querySelectorAll('[data-slot="file-upload-item-name"]')) expect((name as HTMLElement).scrollWidth).toBeLessThanOrEqual((name as HTMLElement).clientWidth)

    for (const button of document.querySelectorAll('[data-slot="file-upload-item-remove"]')) expect(rect(button).right).toBeLessThanOrEqual(bounds.right + 0.5)
  })

  it('keeps every state inside its item in a container of 320 px, with a long name, a long message and the retry button', async () => {
    await page.viewport(320, 640)
    document.body.style.margin = '0'

    const long = (name: string, type: string) => new File(['x'], name, { type })

    renderInBrowser(
      <div data-testid="box" style={{ inlineSize: 320, overflow: 'auto' }}>
        <FileUpload
          label="Anexos"
          fullWidth
          multiple
          onRetry={() => undefined}
          defaultValue={[long(longName, 'application/pdf'), long(`${longName}.png`, 'image/png'), long(`${longName}.txt`, 'text/plain'), long(`${longName}.md`, 'text/markdown')]}
          itemState={(file) =>
            file.name.endsWith('.pdf')
              ? { status: 'queued' }
              : file.name.endsWith('.png')
                ? { status: 'uploading', progress: 70 }
                : file.name.endsWith('.txt')
                  ? { status: 'done' }
                  : { status: 'error', message: `Falhou ${'por um motivo muito comprido '.repeat(6)}${'semquebranenhuma'.repeat(5)}` }
          }
        />
      </div>
    )
    await waitForSettled(() => document.body)

    const box = document.querySelector<HTMLElement>('[data-testid="box"]') as HTMLElement
    const bounds = rect(box)

    expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
    expect(document.querySelectorAll('[data-slot="file-upload-item-state"]')).toHaveLength(4)

    for (const item of document.querySelectorAll('[data-slot="file-upload-item"]'))
      for (const inner of item.querySelectorAll('*')) {
        expect(rect(inner).right, inner.getAttribute('data-slot') ?? inner.tagName).toBeLessThanOrEqual(rect(item).right + 0.5)
        expect(rect(inner).left, inner.getAttribute('data-slot') ?? inner.tagName).toBeGreaterThanOrEqual(rect(item).left - 0.5)
        expect(rect(item).right).toBeLessThanOrEqual(bounds.right + 0.5)
      }

    for (const state of document.querySelectorAll('[data-slot="file-upload-item-state"]')) {
      expect((state as HTMLElement).scrollWidth).toBeLessThanOrEqual((state as HTMLElement).clientWidth)
      expect(rect(state).height).toBeGreaterThan(0)
    }

    expect(rect(part('progress-track')).width).toBeGreaterThan(100)
  })

  it('mirrors the state in a right-to-left page: the retry button goes to the left of the message', () => {
    renderInBrowser(rtl(stage(<FileUpload label="Anexos" defaultValue={[notes()]} onRetry={() => undefined} itemState={allStates} />)))

    expect(rect(retry('notes.md')).left).toBeLessThan(rect(part('file-upload-item-message')).left)
  })

  it('shrinks with a container that is narrower than its minimum width, instead of overflowing it', () => {
    renderInBrowser(
      <div data-testid="box" style={{ inlineSize: 180 }}>
        <FileUpload label="Anexos" />
      </div>
    )

    const box = document.querySelector<HTMLElement>('[data-testid="box"]') as HTMLElement

    expect(rect(zone()).width).toBeLessThanOrEqual(180)
    expect(rect(zone()).right).toBeLessThanOrEqual(rect(box).right + 0.5)
  })

  it('is at least as wide as its minimum in a row, one and a half times the minimum of an Input', () => {
    renderInBrowser(
      <div style={{ display: 'flex', inlineSize: 640 }}>
        <FileUpload label="Anexos" labels={{ prompt: 'Solte' }} />
      </div>
    )

    expect(rect(part('file-upload')).width).toBe(300)
    expect(rect(zone()).width).toBe(300)
  })

  it('takes the width of the container with fullWidth', () => {
    renderInBrowser(
      <div style={{ inlineSize: 500 }}>
        <FileUpload label="Anexos" fullWidth />
      </div>
    )

    expect(rect(part('file-upload')).width).toBe(500)
  })

  it('mirrors in a right-to-left page: the remove button goes to the left, and the name starts on the right', () => {
    renderInBrowser(rtl(stage(<FileUpload label="Anexos" defaultValue={[hello()]} />)))

    const wrapper = rect(part('file-upload'))

    expect(rect(remove('hello.txt')).left).toBeLessThan(rect(part('file-upload-item-size')).left)
    expect(rect(part('file-upload-item-size')).left).toBeLessThan(rect(part('file-upload-item-name')).left)
    expect(Math.abs(rect(part('file-upload-label')).right - wrapper.right)).toBeLessThanOrEqual(1)
    expect(getComputedStyle(part('file-upload-item-name')).direction).toBe('rtl')
    expect(getComputedStyle(part('file-upload-item-size')).unicodeBidi).toBe('plaintext')
  })

  const forced = unlessWebkit('forcedColors') ? it : it.skip

  forced('keeps the drag visible in forced colors, where the colors of the area are gone', async () => {
    await setForcedColors('active')
    renderInBrowser(stage(<FileUpload label="Anexos" />))
    await waitForSettled(() => document.body)

    expect(getComputedStyle(zone()).borderTopStyle).toBe('dashed')

    drag('dragenter', zone(), transferOf(hello()))

    await becomes(zone, 'border-top-style', 'solid')
  })

  forced('keeps the focus ring in forced colors', async () => {
    await setForcedColors('active')
    renderInBrowser(stage(<FileUpload label="Anexos" />))
    await userEvent.tab()

    await becomes(zone, 'outline-style', 'solid')
  })
})

describe('the accessibility of the FileUpload in a real browser', () => {
  it.each(['light', 'dark'] as const)('has no violations in the %s theme, contrast included, in every state', async (mode) => {
    paint()
    renderInBrowser(
      stage(
        <>
          <FileUpload label="Anexos" required helperText="Imagens de até 2 MB" multiple defaultValue={[hello(), photo()]} />
          <FileUpload label="Com erro" error="Escolha um arquivo" />
          <FileUpload />
          <FileUpload label="Fechado" disabled defaultValue={[hello()]} />
          <FileUpload label="Arrastando" />
        </>
      ),
      'never',
      mode
    )
    drag('dragenter', part('file-upload-dropzone', 4), transferOf(hello()))
    await expect.poll(() => part('file-upload-dropzone', 4).hasAttribute('data-dragging')).toBe(true)
    await waitForSettled(() => document.body)

    expect(await accessibilityViolations(document.body)).toEqual([])
  })

  it.each(['light', 'dark'] as const)('has no violations in the %s theme with the list hidden and with the label above a filled field', async (mode) => {
    paint()
    renderInBrowser(
      stage(
        <>
          <FileUpload label="Sem lista" hideList defaultValue={[hello()]} />
          <FileUpload label="Preenchido" multiple defaultValue={[hello(), photo(), report()]} labels={{ prompt: 'Solte aqui' }} />
        </>
      ),
      'never',
      mode
    )
    await waitForSettled(() => document.body)

    expect(await accessibilityViolations(document.body)).toEqual([])
  })

  it.each(['light', 'dark'] as const)('has no violations in the %s theme with the four states, the retry button and the refusals', async (mode) => {
    paint()
    renderInBrowser(
      stage(
        <>
          <FileUpload label="Com estados" multiple accept=".txt,.png,.pdf,.md" defaultValue={[hello(), photo(), report(), notes()]} onRetry={() => undefined} itemState={allStates} />
          <FileUpload label="Fechado" disabled defaultValue={[notes()]} onRetry={() => undefined} itemState={allStates} />
          <FileUpload label="Com recusa" accept="image/*" helperText="Só imagens" />
        </>
      ),
      'never',
      mode
    )
    await userEvent.upload(document.querySelectorAll<HTMLInputElement>('input[type="file"]')[2] as HTMLInputElement, hello())
    await expect.poll(() => part('file-upload-rejections')).toBeTruthy()
    await waitForSettled(() => document.body)

    expect(await accessibilityViolations(document.body)).toEqual([])
  })

  it('names the input by the label, describes it by the helper and by the error, and marks it as invalid', () => {
    renderInBrowser(
      stage(
        <>
          <FileUpload label="Anexos" helperText="Ajuda" />
          <FileUpload label="Com erro" error="Errado" id="erro" />
        </>
      )
    )

    const [first, second] = [...document.querySelectorAll<HTMLInputElement>('input[type="file"]')]

    expect(first?.labels?.[0]?.textContent).toBe('Anexos')
    expect(first?.getAttribute('aria-describedby')).toBe(part('file-upload-helper').id)
    expect(second?.getAttribute('aria-describedby')).toBe(part('file-upload-error').id)
    expect(second?.getAttribute('aria-invalid')).toBe('true')
    expect(first?.hasAttribute('aria-invalid')).toBe(false)
  })
})
