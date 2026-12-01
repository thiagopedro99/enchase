import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { useState } from 'react'

import { Stepper } from '@components/common/Stepper/index.tsx'
import { contrastRatio } from '@styles/theme/contrast.ts'
import { builtInStyleEntries, builtInStyles } from '@tests/shared/fixtures/styles.ts'
import { accessibilityViolations } from '../../../support/axe.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { letGoOfTheMouse, pressMouse } from '../../../support/pointer.ts'
import { setForcedColors, setReducedMotion } from '../../../support/media.ts'
import { unlessWebkit } from '../../../support/browserSkips.ts'
import { waitForSettled } from '../../../support/settle.ts'

import type { StepperProps, StepperStep } from '@components/common/Stepper/types.ts'
import type { CSSProperties } from 'react'

const five: StepperStep[] = [
  { value: 'personal', label: 'Dados pessoais' },
  { value: 'address', label: 'Endereço' },
  { value: 'payment', label: 'Pagamento' },
  { value: 'review', label: 'Revisão' },
  { value: 'confirmation', label: 'Confirmação' }
]

const four: StepperStep[] = [
  { value: 'account', label: 'Conta', description: 'E-mail e senha' },
  { value: 'profile', label: 'Perfil', description: 'Nome e foto', optional: true },
  { value: 'billing', label: 'Pagamento', error: true },
  { value: 'review', label: 'Revisão' }
]

const allStates: StepperStep[] = [
  { value: 'a', label: 'Conta', description: 'E-mail e senha' },
  { value: 'b', label: 'Perfil', optional: true },
  { value: 'c', label: 'Endereço', error: true },
  { value: 'd', label: 'Pagamento' },
  { value: 'e', label: 'Revisão' },
  { value: 'f', label: 'Entrega', error: true },
  { value: 'g', label: 'Confirmação', disabled: true }
]

const surfaces = ['surface', 'background', 'surface-container-low', 'surface-container', 'surface-container-high'] as const

const part = (name: string, index = 0, root: ParentNode = document.body) => root.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)[index]

const parts = (name: string, root: ParentNode = document.body) => [...root.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)]

const roots = () => parts('stepper')

const rect = (element: Element) => element.getBoundingClientRect()

const textOf = (step: HTMLElement) => part('stepper-label', 0, step).parentElement as HTMLElement

const isHidden = (step: HTMLElement) => rect(textOf(step)).width <= 1.5

const surface = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--enchase-color-${name}`).trim()

const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize)

const Box = ({ width, children, dir }: { width: number; children: React.ReactNode; dir?: 'rtl' | 'ltr' }) => (
  <div data-testid="box" dir={dir} style={{ inlineSize: width }}>
    {children}
  </div>
)

const paintBody = () => {
  document.body.style.backgroundColor = 'var(--enchase-color-background)'
  document.body.style.color = 'var(--enchase-color-text-primary)'
}

const noSidewaysScroll = () => {
  const box = document.querySelector<HTMLElement>('[data-testid="box"]') as HTMLElement

  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)

  for (const stepper of roots()) {
    expect(stepper.scrollWidth).toBeLessThanOrEqual(stepper.clientWidth)

    for (const element of stepper.querySelectorAll('[data-slot="stepper-marker"], [data-slot="stepper-summary"], [data-slot="stepper-trigger"]')) {
      expect(rect(element).right, element.getAttribute('data-slot') ?? '').toBeLessThanOrEqual(rect(stepper).right + 0.5)
      expect(rect(element).left, element.getAttribute('data-slot') ?? '').toBeGreaterThanOrEqual(rect(stepper).left - 0.5)
    }
  }
}

afterEach(async () => {
  await setForcedColors('none')
  await setReducedMotion('no-preference')
})

describe('Stepper horizontal in a real browser', () => {
  it('lays the steps in a row, in order, with the markers on one line and a connector between them', () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={four} defaultValue="profile" />
      </Box>
    )
    const items = parts('stepper-step')
    const markers = parts('stepper-marker')
    const connectors = parts('stepper-connector')

    expect(items).toHaveLength(4)
    expect(connectors).toHaveLength(3)
    expect(new Set(markers.map((marker) => Math.round(rect(marker).top))).size).toBe(1)

    for (let index = 1; index < markers.length; index += 1) expect(rect(markers[index]).left).toBeGreaterThan(rect(markers[index - 1]).right)

    connectors.forEach((connector, index) => {
      expect(rect(connector).left, `connector ${index} starts after its marker`).toBeGreaterThanOrEqual(rect(markers[index]).right - 0.5)
      expect(rect(connector).right, `connector ${index} ends before the next marker`).toBeLessThanOrEqual(rect(markers[index + 1]).left + 0.5)
      expect(rect(connector).height).toBeCloseTo(1, 0)
      expect(Math.abs((rect(connector).top + rect(connector).bottom) / 2 - (rect(markers[index]).top + rect(markers[index]).bottom) / 2), `connector ${index} sits on the middle of the markers`).toBeLessThanOrEqual(1)
    })

    noSidewaysScroll()
  })

  it('shows every label and description, and hides the summary, when the steps fit', () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={four} defaultValue="profile" />
      </Box>
    )

    for (const step of parts('stepper-step')) {
      expect(isHidden(step)).toBe(false)
      expect(rect(part('stepper-label', 0, step)).width).toBeGreaterThan(20)
    }

    expect(rect(part('stepper-description')).width).toBeGreaterThan(20)
    expect(rect(part('stepper-summary')).height).toBe(0)
  })

  it('measures the marker of each size and puts the label at the height of its middle', () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={five.slice(0, 3)} defaultValue="address" size="md" />
        <Stepper steps={five.slice(0, 3)} defaultValue="address" size="sm" />
      </Box>
    )
    const [md, sm] = roots()
    const marker = (root: HTMLElement) => rect(part('stepper-marker', 0, root))
    const middle = (box: DOMRect) => (box.top + box.bottom) / 2

    expect(marker(md).width).toBeCloseTo(2 * rem(), 0)
    expect(marker(md).height).toBeCloseTo(2 * rem(), 0)
    expect(marker(sm).width).toBeCloseTo(1.5 * rem(), 0)
    expect(parseFloat(getComputedStyle(part('stepper-label', 0, md)).fontSize)).toBeGreaterThan(parseFloat(getComputedStyle(part('stepper-label', 0, sm)).fontSize))

    for (const root of [md, sm]) expect(Math.abs(middle(rect(part('stepper-label', 0, root))) - middle(marker(root)))).toBeLessThanOrEqual(1)
  })

  it('draws the current label heavier than the others', () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={five.slice(0, 3)} defaultValue="address" />
      </Box>
    )
    const [first, current] = parts('stepper-label')

    expect(parseInt(getComputedStyle(current).fontWeight, 10)).toBeGreaterThan(parseInt(getComputedStyle(first).fontWeight, 10))
  })

  it('wraps a long label between words, never in the middle of a word', () => {
    renderInBrowser(
      <Box width={520}>
        <Stepper steps={[{ value: 'a', label: 'Informações complementares do titular' }, { value: 'b', label: 'Pagamento' }, { value: 'c', label: 'Revisão final' }]} defaultValue="a" />
      </Box>
    )
    const label = part('stepper-label')

    expect(getComputedStyle(label).overflowWrap).toBe('normal')
    expect(rect(label).height).toBeGreaterThan(1.4 * rem() * 1.5)
    expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1)
  })

  it('keeps every word whole at the exact width of the steps, with the room shared by the steps', () => {
    const steps: StepperStep[] = [
      { value: 'a', label: 'Upload the file' },
      { value: 'b', label: 'Map the columns' },
      { value: 'c', label: 'Fix the errors' },
      { value: 'd', label: 'Confirm the import' },
      { value: 'e', label: 'Done' }
    ]

    renderInBrowser(
      <Box width={5 * 10 * rem()}>
        <Stepper steps={steps} defaultValue="c" />
      </Box>
    )

    for (const label of parts('stepper-label')) expect(label.scrollWidth, label.textContent ?? '').toBeLessThanOrEqual(label.clientWidth + 1)

    noSidewaysScroll()
  })

  it('keeps long words whole at the exact width of the steps, in both sizes', () => {
    const steps: StepperStep[] = [
      { value: 'a', label: 'Informações pessoais', description: 'Nome e documento' },
      { value: 'b', label: 'Endereço' },
      { value: 'c', label: 'Pagamento', optional: true },
      { value: 'd', label: 'Confirmação' }
    ]

    renderInBrowser(
      <Box width={4 * 10 * rem()}>
        <Stepper ariaLabel="Medium" steps={steps} defaultValue="b" />
        <Stepper ariaLabel="Small" steps={steps} defaultValue="b" size="sm" />
      </Box>
    )

    for (const label of parts('stepper-label')) expect(label.scrollWidth, label.textContent ?? '').toBeLessThanOrEqual(label.clientWidth + 1)

    for (const description of parts('stepper-description')) expect(description.scrollWidth).toBeLessThanOrEqual(description.clientWidth + 1)

    noSidewaysScroll()
  })

  it('keeps a word that does not fit inside its box instead of sending the page sideways', () => {
    renderInBrowser(
      <Box width={430}>
        <Stepper steps={[{ value: 'a', label: 'Supercalifragilisticexpialidocious' }, { value: 'b', label: 'Dois' }, { value: 'c', label: 'Três' }]} defaultValue="a" />
      </Box>
    )

    noSidewaysScroll()
    expect(getComputedStyle(part('stepper-label')).overflowWrap).toBe('normal')
  })
})

describe('Stepper in a narrow container in a real browser', () => {
  it('fits 5 steps in 320 px: markers kept, labels hidden except the current one, and the summary shown', () => {
    renderInBrowser(
      <Box width={320}>
        <Stepper steps={five} defaultValue="address" />
      </Box>
    )
    const items = parts('stepper-step')
    const summary = part('stepper-summary')

    expect(items.map(isHidden)).toEqual([true, false, true, true, true])
    expect(rect(part('stepper-label', 1)).width).toBeGreaterThan(40)
    expect(rect(summary).height).toBeGreaterThan(10)
    expect(summary).toHaveTextContent('Etapa 2 de 5')
    expect(getComputedStyle(summary).color).not.toBe('rgba(0, 0, 0, 0)')

    for (const marker of parts('stepper-marker')) expect(rect(marker).width).toBeCloseTo(2 * rem(), 0)

    noSidewaysScroll()
  })

  it.each(['sm', 'md'] as const)('keeps the longest word whole in the current label at 320 px, in the %s size', (size) => {
    renderInBrowser(
      <Box width={320}>
        <Stepper steps={five} defaultValue="confirmation" size={size} />
      </Box>
    )
    const label = part('stepper-label', 4)

    expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1)
    noSidewaysScroll()
  })

  it('fits 5 steps in 320 px in the small size and in the vertical orientation too', () => {
    renderInBrowser(
      <Box width={320}>
        <Stepper steps={five} defaultValue="payment" size="sm" />
        <Stepper steps={five} defaultValue="payment" orientation="vertical" />
      </Box>
    )

    noSidewaysScroll()
  })

  it('keeps the hidden labels in the accessibility tree, with the state', async () => {
    renderInBrowser(
      <Box width={320}>
        <Stepper steps={five} value="address" onValueChange={() => undefined} />
      </Box>
    )

    expect(isHidden(parts('stepper-step')[0])).toBe(true)
    await expect.element(page.getByRole('button', { name: /^Dados pessoais\s*,\s*concluída$/ })).toBeInTheDocument()
    expect(parts('stepper-label').map((label) => label.textContent)).toEqual(['Dados pessoais, concluída', 'Endereço, atual', 'Pagamento, a fazer', 'Revisão, a fazer', 'Confirmação, a fazer'])
  })

  it('clips the hidden label so nothing of it is painted', () => {
    renderInBrowser(
      <Box width={320}>
        <Stepper steps={five} defaultValue="address" />
      </Box>
    )
    const hidden = textOf(parts('stepper-step')[0])
    const style = getComputedStyle(hidden)

    expect(style.overflow).toBe('hidden')
    expect(style.clipPath).not.toBe('none')
    expect(rect(hidden).height).toBeLessThanOrEqual(1.5)
  })

  it('collapses sooner with more steps: the threshold is the number of steps times the width of a step', () => {
    renderInBrowser(
      <>
        <Box width={500}>
          <Stepper steps={five.slice(0, 3)} defaultValue="address" />
        </Box>
        <Box width={500}>
          <Stepper steps={five} defaultValue="address" />
        </Box>
      </>
    )
    const [three, fivesteps] = roots()

    expect(parts('stepper-step', three).map(isHidden)).toEqual([false, false, false])
    expect(parts('stepper-step', fivesteps).map(isHidden)).toEqual([true, false, true, true, true])
  })

  it('switches at the width of the steps: collapsed just under it, expanded just over it', () => {
    const step = 10 * rem()

    renderInBrowser(
      <>
        <div data-testid="box" style={{ inlineSize: 4 * step - 4 }}>
          <Stepper steps={four} defaultValue="profile" />
        </div>
        <div style={{ inlineSize: 4 * step + 4 }}>
          <Stepper steps={four} defaultValue="profile" />
        </div>
      </>
    )
    const [under, over] = roots()

    expect(parts('stepper-step', under).map(isHidden)).toEqual([true, false, true, true])
    expect(parts('stepper-step', over).map(isHidden)).toEqual([false, false, false, false])
    expect(rect(part('stepper-summary', 0, under)).height).toBeGreaterThan(10)
    expect(rect(part('stepper-summary', 0, over)).height).toBe(0)
  })

  it('expands, and does not show the summary, at exactly the width of the steps', () => {
    renderInBrowser(
      <Box width={4 * 10 * rem()}>
        <Stepper steps={four} defaultValue="profile" />
      </Box>
    )

    expect(parts('stepper-step').map(isHidden)).toEqual([false, false, false, false])
    expect(rect(part('stepper-summary')).height).toBe(0)
    noSidewaysScroll()
  })

  it('lets a hook change how much room a step needs', () => {
    renderInBrowser(
      <Box width={400}>
        <div style={{ '--enchase-stepper-step-min-width': '4rem' } as CSSProperties}>
          <Stepper steps={five} defaultValue="address" />
        </div>
      </Box>
    )

    expect(parts('stepper-step').map(isHidden)).toEqual([false, false, false, false, false])
    expect(rect(part('stepper-summary')).height).toBe(0)
  })

  it('follows the width of the container and not the one of the window, and comes back when it widens', async () => {
    const Resizable = () => {
      const [width, setWidth] = useState(1000)

      return (
        <>
          <button type="button" onClick={() => setWidth(300)}>
            Narrow
          </button>
          <Box width={width}>
            <Stepper steps={five} defaultValue="address" />
          </Box>
          <button type="button" onClick={() => setWidth(1000)}>
            Wide
          </button>
        </>
      )
    }

    renderInBrowser(<Resizable />)

    expect(parts('stepper-step').map(isHidden)).toEqual([false, false, false, false, false])

    await userEvent.click(page.getByRole('button', { name: 'Narrow' }))

    await expect.poll(() => parts('stepper-step').map(isHidden)).toEqual([true, false, true, true, true])

    await userEvent.click(page.getByRole('button', { name: 'Wide' }))

    await expect.poll(() => parts('stepper-step').map(isHidden)).toEqual([false, false, false, false, false])
  })

  it('does not use script to measure: the root is a size container and nothing is written to the steps', () => {
    renderInBrowser(
      <Box width={320}>
        <Stepper steps={five} defaultValue="address" />
      </Box>
    )

    expect(getComputedStyle(part('stepper')).containerType).toBe('inline-size')
    expect(parts('stepper-step').every((step) => step.getAttribute('style') === null)).toBe(true)
  })
})

describe('Stepper vertical in a real browser', () => {
  it('stacks the steps, shows every label and description in a narrow container, and hides the summary', () => {
    renderInBrowser(
      <Box width={240}>
        <Stepper steps={four} defaultValue="profile" orientation="vertical" />
      </Box>
    )
    const items = parts('stepper-step')

    for (let index = 1; index < items.length; index += 1) expect(rect(items[index]).top).toBeGreaterThan(rect(items[index - 1]).top)

    for (const step of items) expect(isHidden(step)).toBe(false)

    expect(rect(part('stepper-description')).width).toBeGreaterThan(20)
    expect(rect(part('stepper-summary')).height).toBe(0)
    expect(new Set(parts('stepper-marker').map((marker) => Math.round(rect(marker).left))).size).toBe(1)
    noSidewaysScroll()
  })

  it('draws each connector as a vertical line under the middle of its marker, between it and the next marker', () => {
    renderInBrowser(
      <Box width={320}>
        <Stepper steps={four} defaultValue="profile" orientation="vertical" />
      </Box>
    )
    const markers = parts('stepper-marker')

    parts('stepper-connector').forEach((connector, index) => {
      const line = rect(connector)
      const marker = rect(markers[index])

      expect(line.width).toBeCloseTo(1, 0)
      expect(line.height).toBeGreaterThan(4)
      expect(Math.abs((line.left + line.right) / 2 - (marker.left + marker.right) / 2)).toBeLessThanOrEqual(1)
      expect(line.top).toBeGreaterThanOrEqual(marker.bottom)
      expect(line.bottom).toBeLessThanOrEqual(rect(markers[index + 1]).top)
    })
  })

  it('puts the label at the height of the middle of the marker, with the description below it', () => {
    renderInBrowser(
      <Box width={320}>
        <Stepper steps={four} defaultValue="profile" orientation="vertical" />
      </Box>
    )
    const marker = rect(part('stepper-marker'))
    const label = rect(part('stepper-label'))

    expect(Math.abs((label.top + label.bottom) / 2 - (marker.top + marker.bottom) / 2)).toBeLessThanOrEqual(1)
    expect(rect(part('stepper-description')).top).toBeGreaterThanOrEqual(label.bottom - 1)
  })

  it('wraps a long description inside the container', () => {
    renderInBrowser(
      <Box width={240}>
        <Stepper steps={[{ value: 'a', label: 'Conta', description: 'Use um e-mail que você consulta todo dia, com uma senha longa e única para este serviço.' }, { value: 'b', label: 'Perfil' }]} orientation="vertical" />
      </Box>
    )

    expect(rect(part('stepper-description')).height).toBeGreaterThan(2 * 1.5 * 0.875 * rem() * 0.9)
    noSidewaysScroll()
  })
})

describe('Stepper in RTL in a real browser', () => {
  it('lays the steps from the right and puts the connector between the markers', () => {
    renderInBrowser(
      <Box width={800} dir="rtl">
        <Stepper steps={four} defaultValue="profile" />
      </Box>
    )
    const markers = parts('stepper-marker')

    for (let index = 1; index < markers.length; index += 1) expect(rect(markers[index]).right).toBeLessThan(rect(markers[index - 1]).left)

    parts('stepper-connector').forEach((connector, index) => {
      expect(rect(connector).right).toBeLessThanOrEqual(rect(markers[index]).left + 0.5)
      expect(rect(connector).left).toBeGreaterThanOrEqual(rect(markers[index + 1]).right - 0.5)
    })

    expect(getComputedStyle(part('stepper-label')).direction).toBe('rtl')
  })

  it('mirrors the narrow layout: the current label follows its marker to the left and the summary starts at the right', () => {
    renderInBrowser(
      <Box width={320} dir="rtl">
        <Stepper steps={five} defaultValue="address" />
      </Box>
    )
    const box = rect(document.querySelector('[data-testid="box"]') as HTMLElement)
    const marker = rect(part('stepper-marker', 1))

    expect(rect(part('stepper-label', 1)).right).toBeLessThanOrEqual(marker.left)
    expect(Math.abs(rect(part('stepper-summary')).right - box.right)).toBeLessThanOrEqual(1)
    noSidewaysScroll()
  })

  it('puts the vertical markers on the right, with the connector under their middle', () => {
    renderInBrowser(
      <Box width={320} dir="rtl">
        <Stepper steps={four} defaultValue="profile" orientation="vertical" />
      </Box>
    )
    const box = rect(document.querySelector('[data-testid="box"]') as HTMLElement)
    const markers = parts('stepper-marker')

    for (const marker of markers) expect(box.right - rect(marker).right).toBeLessThanOrEqual(1.5 * rem())

    parts('stepper-connector').forEach((connector, index) => {
      expect(Math.abs((rect(connector).left + rect(connector).right) / 2 - (rect(markers[index]).left + rect(markers[index]).right) / 2)).toBeLessThanOrEqual(1)
    })
  })
})

describe('Stepper navigation in a real browser', () => {
  it('goes back to a complete step with the mouse', async () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={four} defaultValue="review" onValueChange={() => undefined} />
      </Box>
    )

    expect(part('stepper-step', 3).getAttribute('aria-current')).toBe('step')

    await userEvent.click(page.getByRole('button', { name: /^Conta/ }))

    expect(part('stepper-step', 0).getAttribute('aria-current')).toBe('step')
    expect(parts('stepper-step').map((step) => step.getAttribute('data-state'))).toEqual(['current', 'upcoming', 'upcoming', 'upcoming'])
  })

  it('goes back with the keyboard, in Tab order', async () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={four} value="review" onValueChange={() => undefined} />
      </Box>
    )

    await userEvent.tab()

    expect(document.activeElement).toBe(parts('stepper-trigger')[0])

    await userEvent.tab()

    expect(document.activeElement).toBe(parts('stepper-trigger')[1])

    await userEvent.tab()

    expect(document.activeElement).toBe(parts('stepper-trigger')[2])
  })

  it('draws the inner focus ring of the tabs and the menu on a focused step, inside the box of the button and short of the marker, only when reached by keyboard', async () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={four} defaultValue="review" onValueChange={() => undefined} />
      </Box>
    )

    await userEvent.tab()
    const style = getComputedStyle(parts('stepper-trigger')[0])

    expect(document.activeElement).toBe(parts('stepper-trigger')[0])
    expect(style.outlineStyle).toBe('solid')
    expect(parseFloat(style.outlineWidth)).toBe(2)
    expect(parseFloat(style.outlineOffset)).toBe(Number.isNaN(rootToken('--enchase-focus-offset-inset')) ? -2 : rootToken('--enchase-focus-offset-inset'))
    expect(parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth)).toBeLessThanOrEqual(0)
    expect(-parseFloat(style.outlineOffset)).toBeLessThanOrEqual(Math.min(parseFloat(style.paddingInlineStart), parseFloat(style.paddingBlockStart)))
    expect(getComputedStyle(parts('stepper-trigger')[1]).outlineStyle).toBe('none')

    for (const name of surfaces) expect(contrastRatio(style.outlineColor, surface(name)), name).toBeGreaterThanOrEqual(3)
  })

  it('does not draw the ring after a click', async () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={four} value="review" onValueChange={() => undefined} />
      </Box>
    )

    await userEvent.click(parts('stepper-trigger')[1])

    expect(getComputedStyle(parts('stepper-trigger')[1]).outlineStyle).toBe('none')
  })

  it('has a target of at least 24 px on each button', () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={four} defaultValue="review" size="sm" onValueChange={() => undefined} />
      </Box>
    )

    for (const trigger of parts('stepper-trigger')) {
      expect(rect(trigger).width).toBeGreaterThanOrEqual(24)
      expect(rect(trigger).height).toBeGreaterThanOrEqual(24)
    }
  })

  it('only fades the halo of the marker, and draws the underline of the label with no transition', () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={four} value="review" onValueChange={() => undefined} />
      </Box>
    )
    const trigger = parts('stepper-trigger')[0]

    expect(getComputedStyle(part('stepper-marker', 0, trigger), '::after').transitionProperty).toBe('opacity')
    expect(parseFloat(getComputedStyle(part('stepper-label', 0, trigger)).transitionDuration)).toBe(0)
    expect(getComputedStyle(trigger).transitionProperty).not.toContain('background')
  })

  it('keeps no spatial motion with reduced motion on', async () => {
    await setReducedMotion('reduce')
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={four} value="review" onValueChange={() => undefined} />
      </Box>
    )

    for (const element of document.body.querySelectorAll('[data-slot^="stepper"]')) {
      const style = getComputedStyle(element)

      expect(style.transform, element.getAttribute('data-slot') ?? '').toBe('none')
      expect(style.animationName).toBe('none')
    }
  })
})

const haloOf = (marker: HTMLElement) => {
  const style = getComputedStyle(marker, '::after')

  return { opacity: parseFloat(style.opacity), shadow: style.boxShadow, spread: parseFloat(style.boxShadow.match(/(-?[\d.]+)px$/)?.[1] ?? '0'), content: style.content }
}

const nameOf = (label: HTMLElement) => label.firstElementChild as HTMLElement

const underlineOf = (label: HTMLElement) => getComputedStyle(nameOf(label)).textDecorationLine

const rootToken = (name: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name))

const boxOf = (element: Element) => {
  const { left, top, width, height } = rect(element)

  return [left, top, width, height]
}

type Area = { left: number; right: number; top: number; bottom: number }

const overlaps = (a: Area, b: Area) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.01 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.01

const within = (inner: Area, outer: Area) => inner.left >= outer.left && inner.right <= outer.right && inner.top >= outer.top && inner.bottom <= outer.bottom

const grow = (box: DOMRect, by: number): Area => ({ left: box.left - by, right: box.right + by, top: box.top - by, bottom: box.bottom + by })

const areaOf = (element: Element): Area => {
  const box = rect(element)

  return { left: box.left, right: box.right, top: box.top, bottom: box.bottom }
}

const channels = (color: string) => (color.match(/-?[\d.]+/g) ?? []).slice(0, 3).map(Number)

const mixed = (top: string, bottom: string, alpha: number) => `rgb(${channels(bottom).map((value, index) => value * (1 - alpha) + channels(top)[index] * alpha).join(', ')})`

describe('Stepper hover in a real browser', () => {
  const styleModes = builtInStyleEntries.flatMap(([name, style]) => (['light', 'dark'] as const).map((mode) => [name, mode, style] as const))

  it.each(styleModes)('marks a complete step under the pointer on its marker and label, with no plate behind the button, on the %s style in the %s theme', async (_name, mode, style) => {
    paintBody()
    renderInBrowser(
      <Box width={900}>
        <Stepper steps={four} value="review" onValueChange={() => undefined} />
      </Box>,
      'never',
      mode,
      { style }
    )
    const [first, second] = parts('stepper-trigger')
    const marker = part('stepper-marker', 0, first)
    const label = part('stepper-label', 0, first)

    expect(haloOf(marker).opacity).toBe(0)
    expect(underlineOf(label)).toBe('none')

    await userEvent.hover(first)
    await expect.poll(() => haloOf(marker).opacity).toBeCloseTo(rootToken('--enchase-state-hover'), 3)
    await waitForSettled(() => first)

    const trigger = getComputedStyle(first)
    const halo = haloOf(marker)

    expect(trigger.backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(trigger.backgroundImage).toBe('none')
    expect(trigger.boxShadow).toBe('none')
    expect(getComputedStyle(first, '::after').content).toBe('none')
    expect(getComputedStyle(first, '::before').content).toBe('none')
    expect(halo.spread).toBeCloseTo(rootToken('--enchase-halo-size'), 1)
    expect(halo.shadow.startsWith(getComputedStyle(marker).borderTopColor)).toBe(true)
    expect(underlineOf(label)).toBe('underline')
    expect(parseFloat(getComputedStyle(nameOf(label)).textUnderlineOffset)).toBeCloseTo(0.2 * parseFloat(getComputedStyle(label).fontSize), 1)
    expect(getComputedStyle(part('stepper-description', 0, first)).textDecorationLine).toBe('none')
    expect(getComputedStyle(part('stepper-optional', 0, second)).textDecorationLine).toBe('none')
    expect(haloOf(part('stepper-marker', 0, second)).opacity).toBe(0)
    expect(underlineOf(part('stepper-label', 0, second))).toBe('none')

    await userEvent.unhover(first)
    await expect.poll(() => haloOf(marker).opacity).toBe(0)
    expect(underlineOf(label)).toBe('none')
  })

  it('draws the halo in the color of the marker, also on a step with an error and on a step to do', async () => {
    renderInBrowser(
      <Box width={900}>
        <Stepper steps={four} value="account" linear={false} onValueChange={() => undefined} />
      </Box>,
      'never',
      'light',
      { style: builtInStyles.material3 }
    )
    const [profile, billing] = parts('stepper-trigger')

    for (const trigger of [profile, billing]) {
      const marker = part('stepper-marker', 0, trigger)

      await userEvent.hover(trigger)
      await expect.poll(() => haloOf(marker).opacity).toBeGreaterThan(0)

      expect(haloOf(marker).spread).toBeCloseTo(10, 1)
      expect(haloOf(marker).shadow.startsWith(getComputedStyle(marker).borderTopColor)).toBe(true)
      expect(underlineOf(part('stepper-label', 0, trigger))).toBe('underline')
    }

    expect(getComputedStyle(part('stepper-marker', 0, billing)).borderTopColor).not.toBe(getComputedStyle(part('stepper-marker', 0, profile)).borderTopColor)
  })

  it('lays the pressed halo of the state token over the marker while the mouse is down, with no movement of the button', async () => {
    renderInBrowser(
      <Box width={900}>
        <Stepper steps={four} defaultValue="review" onValueChange={() => undefined} />
      </Box>,
      'never',
      'light',
      { style: builtInStyles.material3 }
    )
    const trigger = parts('stepper-trigger')[0]
    const before = boxOf(trigger)

    await pressMouse('[data-slot="stepper-trigger"]')
    await expect.poll(() => haloOf(part('stepper-marker', 0, trigger)).opacity).toBeCloseTo(rootToken('--enchase-state-pressed'), 3)
    expect(getComputedStyle(trigger).transform).toBe('none')
    expect(boxOf(trigger)).toEqual(before)

    await letGoOfTheMouse()
  })

  it.each([
    ['horizontal', 'md', 'ltr', 900],
    ['horizontal', 'sm', 'ltr', 900],
    ['horizontal', 'md', 'rtl', 900],
    ['horizontal', 'md', 'ltr', 300],
    ['vertical', 'md', 'ltr', 300],
    ['vertical', 'sm', 'ltr', 300],
    ['vertical', 'md', 'rtl', 300]
  ] as const)('moves nothing between rest and hover in the %s %s %s layout at %d px, and keeps the focus ring inside the button, off the connectors', async (orientation, size, dir, width) => {
    const narrow = orientation === 'horizontal' && width === 300

    renderInBrowser(
      <Box width={width} dir={dir}>
        <Stepper steps={narrow ? five : four} defaultValue={narrow ? 'confirmation' : 'review'} orientation={orientation} size={size} onValueChange={() => undefined} />
      </Box>,
      'never',
      'light',
      { style: builtInStyles.material3 }
    )
    const triggers = parts('stepper-trigger')
    const connectors = parts('stepper-connector')
    const boxes = () => ['stepper-trigger', 'stepper-marker', 'stepper-connector', 'stepper-label', 'stepper-step'].flatMap((name) => parts(name).map(boxOf))
    const rest = boxes()

    expect(triggers.length).toBeGreaterThanOrEqual(3)

    for (const [index, trigger] of triggers.entries()) {
      const marker = part('stepper-marker', 0, trigger)

      await userEvent.hover(trigger)
      await expect.poll(() => haloOf(marker).opacity).toBeGreaterThan(0)
      await waitForSettled(() => trigger)

      boxes().forEach((box, position) => box.forEach((value, axis) => expect(Math.abs(value - rest[position][axis]), `box ${position} axis ${axis}`).toBeLessThanOrEqual(0.5)))

      expect(index).toBeLessThan(triggers.length)
    }

    await userEvent.unhover(triggers[triggers.length - 1])
    await userEvent.tab()

    for (const [index, trigger] of triggers.entries()) {
      if (index > 0) await userEvent.tab()

      expect(document.activeElement).toBe(trigger)
      const style = getComputedStyle(trigger)
      const ring = grow(rect(trigger), parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth))
      const inside = grow(rect(trigger), parseFloat(style.outlineOffset))

      expect(within(ring, areaOf(trigger))).toBe(true)

      for (const connector of connectors) {
        const line = areaOf(connector)
        const leavesItsOwnStep = trigger.parentElement?.contains(connector) === true && line.top < rect(trigger).bottom

        expect(overlaps(ring, line) && !within(line, inside) && !leavesItsOwnStep, `focus ring of step ${index} over a connector`).toBe(false)
      }
    }

    noSidewaysScroll()
  })

  it.each(styleModes)('lays a layer of the state color inside the marker of every button, under the number and the icon, on the %s style in the %s theme', async (_name, mode, style) => {
    paintBody()
    renderInBrowser(
      <Box width={900}>
        <Stepper steps={allStates} value="d" linear={false} onValueChange={() => undefined} />
      </Box>,
      'never',
      mode,
      { style }
    )
    const complete = parts('stepper-trigger')[0]
    const marker = part('stepper-marker', 0, complete)
    const layer = () => getComputedStyle(marker, '::before')

    expect(parseFloat(layer().opacity)).toBe(0)
    expect(layer().content).not.toBe('none')

    await userEvent.hover(complete)
    await expect.poll(() => parseFloat(layer().opacity)).toBeCloseTo(rootToken('--enchase-state-hover'), 3)
    await waitForSettled(() => complete)

    expect(layer().backgroundColor).toBe(getComputedStyle(marker).borderTopColor)
    expect(layer().position).toBe('absolute')
    expect(layer().zIndex).toBe('-1')
    expect(layer().transitionProperty).toBe('opacity')
    expect(parseFloat(layer().width)).toBeCloseTo(marker.clientWidth, 1)
    expect(parseFloat(layer().height)).toBeCloseTo(marker.clientHeight, 1)
    expect(layer().borderTopLeftRadius).toBe(getComputedStyle(marker).borderTopLeftRadius)
    expect(getComputedStyle(marker).isolation).toBe('isolate')
    expect(rect(marker.querySelector('svg') as Element).width).toBeGreaterThan(0)
  })

  it.each(styleModes)('keeps the number at 4.5:1 and the icon at 3:1 over the hover and pressed layer of the marker, in every state, on the %s style in the %s theme', async (_name, mode, style) => {
    paintBody()
    renderInBrowser(
      <Box width={1200}>
        <Stepper steps={allStates} value="d" linear={false} onValueChange={() => undefined} />
      </Box>,
      'never',
      mode,
      { style }
    )
    await waitForSettled(() => document.body)
    const probe = document.body.appendChild(document.createElement('div'))
    const resolved = (value: string) => {
      probe.style.color = value

      return getComputedStyle(probe).color
    }
    const markers = parts('stepper-marker')
    const check = (marker: HTMLElement, opacity: number, label: string) => {
      const style = getComputedStyle(marker)
      const solid = !/rgba\(.*,\s*0\)$/.test(style.backgroundColor) && style.backgroundColor !== 'transparent'
      const needed = marker.querySelector('svg') === null ? 4.5 : 3

      for (const surfaceName of surfaces) {
        const under = solid ? style.backgroundColor : resolved(`var(--enchase-color-${surfaceName})`)

        expect(contrastRatio(style.color, mixed(style.borderTopColor, under, opacity)), `${label} on ${surfaceName}`).toBeGreaterThanOrEqual(needed)
      }
    }

    for (const index of [0, 1, 2, 4, 5]) {
      const marker = markers[index]
      const trigger = parts('stepper-trigger').find((candidate) => candidate.contains(marker)) as HTMLElement
      const layer = () => parseFloat(getComputedStyle(marker, '::before').opacity)

      await userEvent.hover(trigger)
      await expect.poll(layer).toBeCloseTo(rootToken('--enchase-state-hover'), 3)
      check(marker, rootToken('--enchase-state-hover'), `marker ${index} hovered`)

      await pressMouse(`[data-slot="stepper-step"]:nth-child(${index + 1}) [data-slot="stepper-trigger"]`)
      await expect.poll(layer).toBeCloseTo(rootToken('--enchase-state-pressed'), 3)
      check(marker, rootToken('--enchase-state-pressed'), `marker ${index} pressed`)
      await letGoOfTheMouse()
      await userEvent.unhover(trigger)
    }

    probe.remove()
  })

  it.each(styleModes)('turns the number of a step to do to the main text color under the pointer and while pressed, and leaves the other markers alone, on the %s style in the %s theme', async (_name, mode, style) => {
    paintBody()
    renderInBrowser(
      <Box width={1200}>
        <Stepper steps={allStates} value="d" linear={false} onValueChange={() => undefined} />
      </Box>,
      'never',
      mode,
      { style }
    )
    const probe = document.body.appendChild(document.createElement('div'))

    probe.style.color = 'var(--enchase-color-text-primary)'
    const primary = getComputedStyle(probe).color

    probe.remove()
    const markers = parts('stepper-marker')
    const triggerOf = (marker: HTMLElement) => parts('stepper-trigger').find((candidate) => candidate.contains(marker)) as HTMLElement
    const rest = markers.map((marker) => getComputedStyle(marker).color)
    const before = markers.map(boxOf)

    expect(rest[4]).not.toBe(primary)

    await userEvent.hover(triggerOf(markers[4]))
    await expect.poll(() => getComputedStyle(markers[4]).color).toBe(primary)
    expect(boxOf(markers[4])).toEqual(before[4])

    await userEvent.hover(triggerOf(markers[5]))
    await expect.poll(() => getComputedStyle(markers[4]).color).toBe(rest[4])
    expect(getComputedStyle(markers[5]).color).toBe(rest[5])

    await userEvent.hover(triggerOf(markers[0]))
    await expect.poll(() => getComputedStyle(markers[0]).color).toBe(rest[0])

    await userEvent.hover(triggerOf(markers[6]))
    expect(getComputedStyle(markers[6]).color).toBe(rest[6])

    await pressMouse('[data-slot="stepper-step"]:nth-child(5) [data-slot="stepper-trigger"]')
    await expect.poll(() => getComputedStyle(markers[4]).color).toBe(primary)
    await letGoOfTheMouse()
  })

  it('lets a hook change the color of the number of a step to do under the pointer', async () => {
    renderInBrowser(
      <Box width={900}>
        <div style={{ '--enchase-stepper-marker-color-upcoming-hover': 'rgb(1, 2, 3)' } as CSSProperties}>
          <Stepper steps={four} value="account" linear={false} onValueChange={() => undefined} />
        </div>
      </Box>
    )
    const [profile] = parts('stepper-trigger')

    await userEvent.hover(profile)

    await expect.poll(() => getComputedStyle(part('stepper-marker', 0, profile)).color).toBe('rgb(1, 2, 3)')
  })

  it('does not react on a step that is not a button: the current one, a disabled one, a read-only stepper', async () => {
    renderInBrowser(
      <>
        <Box width={900}>
          <Stepper ariaLabel="Interactive" steps={four.map((step) => (step.value === 'profile' ? { ...step, disabled: true } : step))} value="billing" onValueChange={() => undefined} />
        </Box>
        <Box width={900}>
          <Stepper ariaLabel="Read only" steps={four} value="billing" />
        </Box>
      </>,
      'never',
      'light',
      { style: builtInStyles.material3 }
    )
    const [interactive, readOnly] = roots()
    const steps = parts('stepper-step', interactive)
    const readOnlySteps = parts('stepper-step', readOnly)
    const disabled = part('stepper-trigger', 0, steps[1])
    const targets = [part('stepper-label', 0, steps[2]), part('stepper-label', 0, readOnlySteps[0]), part('stepper-label', 0, readOnlySteps[1]), disabled]

    expect(parts('stepper-trigger', readOnly)).toHaveLength(0)
    expect(haloOf(part('stepper-marker', 0, steps[2])).content).toBe('none')
    expect(haloOf(part('stepper-marker', 0, readOnlySteps[0])).content).toBe('none')
    expect(getComputedStyle(part('stepper-marker', 0, steps[2]), '::before').content).toBe('none')
    expect(getComputedStyle(part('stepper-marker', 0, readOnlySteps[0]), '::before').content).toBe('none')

    for (const target of targets) {
      await userEvent.hover(target)
      await waitForSettled(() => target)

      expect(haloOf(part('stepper-marker', 0, steps[1])).opacity).toBe(0)
      expect(parseFloat(getComputedStyle(part('stepper-marker', 0, steps[1]), '::before').opacity)).toBe(0)

      for (const label of [...parts('stepper-label', interactive), ...parts('stepper-label', readOnly)]) expect(underlineOf(label), label.textContent ?? '').toBe('none')
    }

    expect(getComputedStyle(disabled).cursor).toBe('not-allowed')
  })
})

describe('Stepper in forced colors', () => {
  const run = unlessWebkit('forcedColors') ? it : it.skip

  run('tells the current step from the others by a thicker border, and keeps an icon on the complete and on the error ones', async () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={allStates} defaultValue="d" />
      </Box>
    )

    await setForcedColors('active')
    const markers = parts('stepper-marker')
    const width = (marker: HTMLElement) => parseFloat(getComputedStyle(marker).borderTopWidth)

    expect(width(markers[3])).toBeGreaterThan(width(markers[4]))
    expect(width(markers[3])).toBeGreaterThan(width(markers[0]))
    expect(width(markers[5])).toBeGreaterThan(width(markers[4]))
    expect(markers[0].querySelector('svg')).not.toBeNull()
    expect(markers[2].querySelector('svg')).not.toBeNull()
    expect(markers[5].querySelector('svg')).not.toBeNull()
    expect(markers[4].querySelector('svg')).toBeNull()

    for (const marker of markers) expect(getComputedStyle(marker).borderTopColor).not.toBe('rgba(0, 0, 0, 0)')
  })

  run('fills the current marker with a system color that the other markers do not use', async () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={allStates} defaultValue="d" />
      </Box>
    )

    await setForcedColors('active')
    const markers = parts('stepper-marker')
    const fill = (marker: HTMLElement) => getComputedStyle(marker).backgroundColor

    expect(fill(markers[3])).not.toBe(fill(markers[4]))
    expect(fill(markers[3])).not.toBe(fill(markers[0]))
  })

  run('keeps the underline of the label under the pointer', async () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={four} defaultValue="review" onValueChange={() => undefined} />
      </Box>
    )

    await setForcedColors('active')
    const first = parts('stepper-trigger')[0]

    await userEvent.hover(first)

    await expect.poll(() => underlineOf(part('stepper-label', 0, first))).toBe('underline')
    expect(getComputedStyle(part('stepper-description', 0, first)).textDecorationLine).toBe('none')
  })

  run('keeps the connectors visible', async () => {
    renderInBrowser(
      <Box width={800}>
        <Stepper steps={four} defaultValue="profile" />
      </Box>
    )

    await setForcedColors('active')

    for (const connector of parts('stepper-connector')) expect(getComputedStyle(connector).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
  })
})

describe('Stepper colors in a real browser', () => {
  it.each(builtInStyleEntries.flatMap(([name, style]) => (['light', 'dark'] as const).map((mode) => [name, mode, style] as const)))('keeps the text of every state at 4.5:1 on the %s style in the %s theme', async (_name, mode, style) => {
    paintBody()
    renderInBrowser(
      <Box width={1200}>
        <Stepper steps={allStates} defaultValue="d" />
      </Box>,
      'never',
      mode,
      { style }
    )
    await waitForSettled(() => document.body)
    const markers = parts('stepper-marker')
    const labels = parts('stepper-label')
    const ratio = (foreground: string, background: string) => contrastRatio(foreground, background)
    const colorOf = (element: HTMLElement) => getComputedStyle(element).color
    const fillOf = (element: HTMLElement) => getComputedStyle(element).backgroundColor

    expect(ratio(colorOf(markers[3]), fillOf(markers[3])), 'current marker').toBeGreaterThanOrEqual(4.5)
    expect(ratio(colorOf(markers[0]), fillOf(markers[0])), 'complete marker').toBeGreaterThanOrEqual(4.5)
    expect(ratio(colorOf(markers[2]), fillOf(markers[2])), 'marker with an error').toBeGreaterThanOrEqual(4.5)
    expect(ratio(colorOf(markers[5]), fillOf(markers[5])), 'marker with an error to do').toBeGreaterThanOrEqual(4.5)

    for (const name of surfaces) {
      expect(ratio(colorOf(markers[4]), surface(name)), `number of a step to do on ${name}`).toBeGreaterThanOrEqual(4.5)
      expect(ratio(getComputedStyle(markers[4]).borderTopColor, surface(name)), `border of a step to do on ${name}`).toBeGreaterThanOrEqual(3)

      for (const index of [0, 1, 2, 3, 4, 5]) expect(ratio(colorOf(labels[index]), surface(name)), `label ${index} on ${name}`).toBeGreaterThanOrEqual(4.5)

      expect(ratio(colorOf(part('stepper-description')), surface(name)), `description on ${name}`).toBeGreaterThanOrEqual(4.5)
      expect(ratio(colorOf(part('stepper-optional')), surface(name)), `optional on ${name}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it.each(builtInStyleEntries.flatMap(([name, style]) => (['light', 'dark'] as const).map((mode) => [name, mode, style] as const)))('has no accessibility violations on the %s style in the %s theme, in each layout', async (_name, mode, style) => {
    paintBody()
    const props: Partial<StepperProps> = { onValueChange: () => undefined, linear: false }

    renderInBrowser(
      <main>
        <Box width={1200}>
          <Stepper ariaLabel="Wide, interactive" steps={allStates} defaultValue="d" {...props} />
          <Stepper ariaLabel="Wide, small" steps={allStates} defaultValue="b" size="sm" />
        </Box>
        <Box width={320}>
          <Stepper ariaLabel="Narrow" steps={allStates} defaultValue="c" {...props} />
        </Box>
        <Box width={320}>
          <Stepper ariaLabel="Vertical, interactive" steps={allStates} defaultValue="d" orientation="vertical" {...props} />
          <Stepper ariaLabel="Vertical, small" steps={allStates} defaultValue="a" orientation="vertical" size="sm" />
        </Box>
      </main>,
      'never',
      mode,
      { style }
    )
    await waitForSettled(() => document.body)

    expect(await accessibilityViolations(document.body)).toEqual([])
  })
})
