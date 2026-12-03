import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { Drawer } from '@components/common/Drawer/index.tsx'
import UIProvider from '@components/uiProvider/index.tsx'
import { ptBR } from '@locales/ptBR.ts'
import { clipsOnScreen, compareWithOldTransform, loudColor } from '../../../support/corners.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { nextExit, waitForSettled } from '../../../support/settle.ts'

import type { MotionOverride } from '@motion/types.ts'
import type { DrawerSide } from '@components/common/Drawer/types.ts'
import type { Corner } from '../../../support/corners.ts'
import type { CSSProperties } from 'react'

const panel = () => document.querySelector<HTMLElement>('[data-slot="drawer-panel"]') as HTMLElement

const body = () => document.querySelector<HTMLElement>('[data-slot="drawer-body"]') as HTMLElement

const slow: MotionOverride = { tuning: { duration: 0.8 } }

const Page = ({ side = 'start', tall = false }: { side?: DrawerSide; tall?: boolean }) => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button onClick={() => setOpen(true)}>Abrir</button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Filtros" side={side} size="sm" animation={slow} footer={<button>Salvar</button>}>
        <input aria-label="Nome" />
        {tall && <div style={{ blockSize: 2000 }}>Conteúdo longo</div>}
      </Drawer>
    </>
  )
}

const identity = ['none', 'matrix(1, 0, 0, 1, 0, 0)']

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

const moved = (transforms: Set<string>) => [...transforms].some((transform) => !identity.includes(transform))

const flush = (side: DrawerSide, rtl: boolean) => {
  const box = panel().getBoundingClientRect()
  const area = (document.querySelector('[data-slot="drawer-overlay"]') as HTMLElement).getBoundingClientRect()
  const atLeft = (side === 'start') !== rtl

  return atLeft ? Math.abs(box.left - area.left) : Math.abs(area.right - box.right)
}

afterEach(() => {
  document.documentElement.removeAttribute('style')
})

describe.each([
  ['start', false],
  ['end', false],
  ['start', true],
  ['end', true]
] as const)('the panel of a Drawer on the %s side, right to left %s, with nothing rendered inside it', (side, rtl) => {
  const show = () =>
    rtl
      ? renderInBrowser(
          <div dir="rtl">
            <UIProvider locale={{ ...ptBR, dir: 'rtl' }} motion={{ mode: 'auto' }}>
              <Page side={side} />
            </UIProvider>
          </div>,
          'auto'
        )
      : renderInBrowser(<Page side={side} />, 'auto')

  it('rests with no transform, still moves while it enters and leaves, and ends flush with its edge of the window', async () => {
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    show()
    const seen = new Set<string>()

    await userEvent.click(page.getByRole('button', { name: 'Abrir' }))
    await expect.element(page.getByRole('dialog')).toBeVisible()

    for (let index = 0; index < 20; index += 1) {
      seen.add(getComputedStyle(panel()).transform)
      await frame()
    }

    await waitForSettled(panel)

    expect(getComputedStyle(panel()).transform).toBe('none')
    expect(moved(seen)).toBe(true)
    expect(flush(side, rtl)).toBeLessThanOrEqual(1)

    const leaving = nextExit(() => panel())

    await userEvent.keyboard('{Escape}')
    await leaving
    const left = new Set<string>()

    for (let index = 0; index < 10 && document.querySelector('[data-slot="drawer-panel"]'); index += 1) {
      left.add(getComputedStyle(panel()).transform)
      await frame()
    }

    expect(moved(left)).toBe(true)
    await expect.poll(() => document.querySelector('[data-slot="drawer-panel"]'), { timeout: 4000 }).toBeNull()
  })
})

describe('the panel of a Drawer with nothing rendered inside it', () => {
  it('keeps the scroll in the body and not in the panel, and keeps the rounded edge clipping the content', async () => {
    document.documentElement.style.setProperty('--enchase-drawer-panel-radius', '24px')
    renderInBrowser(<Page side="end" tall />, 'never')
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

  const cornerCases: [DrawerSide, Corner[], Corner[]][] = [
    ['end', ['top-left'], ['bottom-left']],
    ['start', ['top-right'], ['bottom-right']]
  ]

  const variants = [
    { name: 'a loud colored scrolling body', title: undefined, footer: undefined, extraCss: '', inset: 40, padding: '0px' },
    { name: 'a loud colored header and footer around a scrolling body', title: 'Corners', footer: <div style={{ blockSize: 24 }} />, extraCss: `[data-slot="drawer-header"], [data-slot="drawer-footer"] { background-color: ${loudColor} }`, inset: 8, padding: '16px' }
  ]

  for (const variant of variants) {
    for (const [side, upper, lower] of cornerCases) {
      it(`clips ${variant.name} to the rounded corners of a drawer on the ${side} side on the screen, at the top and at the bottom`, async ({ annotate }) => {
        renderInBrowser(
          <Drawer
            open
            onClose={() => undefined}
            title={variant.title}
            ariaLabel="Corners"
            showCloseButton={false}
            footer={variant.footer}
            side={side}
            size="sm"
            style={{ '--enchase-drawer-panel-radius': '28px', '--enchase-drawer-panel-border-width': '0px', '--enchase-drawer-body-padding-block': variant.padding, '--enchase-drawer-body-padding-inline': variant.padding } as CSSProperties}
          >
            <div style={{ blockSize: 2400, backgroundColor: variant.title === undefined ? loudColor : 'transparent' }} />
          </Drawer>,
          'never'
        )
        await expect.element(page.getByRole('dialog')).toBeVisible()
        await waitForSettled(panel)

        const { now, report } = await compareWithOldTransform({ panel, body, slot: 'drawer-panel', oldTransform: 'translate(0, 0)', top: upper, bottom: lower, inset: variant.inset, extraCss: variant.extraCss })

        await annotate(report)

        expect(clipsOnScreen(now.readings), report).toBe(true)
      })
    }
  }
})
