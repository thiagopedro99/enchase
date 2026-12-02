import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { Modal } from '@components/common/Modal/index.tsx'
import { renderInBrowser } from '../../../support/harness.tsx'
import { nextExit, waitForSettled } from '../../../support/settle.ts'

import type { MotionOverride } from '@motion/types.ts'

const panel = () => document.querySelector<HTMLElement>('[data-slot="modal-panel"]') as HTMLElement

const body = () => document.querySelector<HTMLElement>('[data-slot="modal-body"]') as HTMLElement

const slow: MotionOverride = { tuning: { duration: 0.8 } }

const Page = ({ tall = false }: { tall?: boolean }) => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button onClick={() => setOpen(true)}>Abrir</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Título" animation={slow} footer={<button>Salvar</button>}>
        <input aria-label="Nome" />
        {tall && <div style={{ blockSize: 2000 }}>Conteúdo longo</div>}
      </Modal>
    </>
  )
}

const identity = ['none', 'matrix(1, 0, 0, 1, 0, 0)']

describe('the panel of a Modal with nothing rendered inside it', () => {
  it('rests with no transform, still enters and leaves with a transform, and ends where it was centered', async () => {
    renderInBrowser(<Page />, 'auto')
    const seen = new Set<string>()
    const sample = new MutationObserver(() => {
      if (document.querySelector('[data-slot="modal-panel"]')) seen.add(getComputedStyle(panel()).transform)
    })

    sample.observe(document.body, { attributes: true, childList: true, subtree: true })
    await userEvent.click(page.getByRole('button', { name: 'Abrir' }))
    await expect.element(page.getByRole('dialog')).toBeVisible()
    const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

    for (let index = 0; index < 20; index += 1) {
      seen.add(getComputedStyle(panel()).transform)
      await frame()
    }

    await waitForSettled(panel)
    sample.disconnect()
    const box = panel().getBoundingClientRect()
    const overlay = (document.querySelector('[data-slot="modal-overlay"]') as HTMLElement).getBoundingClientRect()

    expect(getComputedStyle(panel()).transform).toBe('none')
    expect([...seen].some((transform) => !identity.includes(transform))).toBe(true)
    expect(Math.abs(box.left + box.width / 2 - (overlay.left + overlay.width / 2))).toBeLessThan(1)
    expect(Math.abs(box.top + box.height / 2 - (overlay.top + overlay.height / 2))).toBeLessThan(1)

    const leaving = nextExit(() => panel())

    await userEvent.keyboard('{Escape}')
    await leaving
    const left = new Set<string>()

    for (let index = 0; index < 10 && document.querySelector('[data-slot="modal-panel"]'); index += 1) {
      left.add(getComputedStyle(panel()).transform)
      await frame()
    }

    expect([...left].some((transform) => !identity.includes(transform))).toBe(true)
    await expect.poll(() => document.querySelector('[data-slot="modal-panel"]'), { timeout: 4000 }).toBeNull()
  })

  it('keeps clipping its content to the rounded corners and keeps the scroll in the body, not in the panel', async () => {
    renderInBrowser(<Page tall />, 'never')
    await userEvent.click(page.getByRole('button', { name: 'Abrir' }))
    await expect.element(page.getByRole('dialog')).toBeVisible()
    const box = panel().getBoundingClientRect()
    const corner = document.elementFromPoint(box.left + 1, box.top + 1)

    expect(getComputedStyle(panel()).overflow).toBe('hidden')
    expect(parseFloat(getComputedStyle(panel()).borderTopLeftRadius)).toBeGreaterThan(8)
    expect(corner === null || !panel().contains(corner)).toBe(true)
    expect(body().scrollHeight).toBeGreaterThan(body().clientHeight)
    expect(getComputedStyle(body()).overflowY).toBe('auto')

    body().scrollTop = 40

    await expect.poll(() => body().scrollTop).toBe(40)
    expect(panel().scrollTop).toBe(0)
  })

  it('still traps Tab inside the panel', async () => {
    renderInBrowser(<Page />, 'never')
    await userEvent.click(page.getByRole('button', { name: 'Abrir' }))
    await expect.element(page.getByRole('dialog')).toBeVisible()

    for (let index = 0; index < 6; index += 1) {
      await userEvent.tab()
      expect(panel().contains(document.activeElement)).toBe(true)
    }
  })
})
