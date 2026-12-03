import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { Modal } from '@components/common/Modal/index.tsx'
import { clipsOnScreen, compareWithOldTransform, loudColor } from '../../../support/corners.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { nextExit, waitForSettled } from '../../../support/settle.ts'

import type { MotionOverride } from '@motion/types.ts'
import type { CSSProperties } from 'react'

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

  it('keeps the scroll in the body, not in the panel', async () => {
    renderInBrowser(<Page tall />, 'never')
    await userEvent.click(page.getByRole('button', { name: 'Abrir' }))
    await expect.element(page.getByRole('dialog')).toBeVisible()

    expect(getComputedStyle(panel()).overflow).toBe('hidden')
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

  const variants = [
    { name: 'a loud colored scrolling body', title: undefined, footer: undefined, extraCss: '', inset: 40, padding: '0px' },
    { name: 'a loud colored header and footer around a scrolling body', title: 'Corners', footer: <div style={{ blockSize: 24 }} />, extraCss: `[data-slot="modal-header"], [data-slot="modal-footer"] { background-color: ${loudColor} }`, inset: 8, padding: '16px' }
  ]

  for (const variant of variants) {
    it(`clips ${variant.name} to the rounded corners on the screen, at the top and at the bottom`, async ({ annotate }) => {
      renderInBrowser(
        <Modal
          open
          onClose={() => undefined}
          title={variant.title}
          ariaLabel="Corners"
          showCloseButton={false}
          footer={variant.footer}
          size="sm"
          style={{ '--enchase-modal-panel-radius': '28px', '--enchase-modal-panel-border-width': '0px', '--enchase-modal-body-padding-block': variant.padding, '--enchase-modal-body-padding-inline': variant.padding } as CSSProperties}
        >
          <div style={{ blockSize: 2400, backgroundColor: variant.title === undefined ? loudColor : 'transparent' }} />
        </Modal>,
        'never'
      )
      await expect.element(page.getByRole('dialog')).toBeVisible()
      await waitForSettled(panel)

      const { now, report } = await compareWithOldTransform({
        panel,
        body,
        slot: 'modal-panel',
        oldTransform: 'translate(0, 0) scale(1)',
        top: ['top-left', 'top-right'],
        bottom: ['bottom-left', 'bottom-right'],
        inset: variant.inset,
        extraCss: variant.extraCss
      })

      await annotate(report)

      expect(clipsOnScreen(now.readings), report).toBe(true)
    })
  }
})
