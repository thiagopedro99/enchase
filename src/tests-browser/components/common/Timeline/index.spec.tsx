import { afterEach, describe, expect, it } from 'vitest'

import { Timeline } from '@components/common/Timeline/index.tsx'
import { contrastRatio } from '@styles/theme/contrast.ts'
import { builtInStyleEntries } from '@tests/shared/fixtures/styles.ts'
import { accessibilityViolations } from '../../../support/axe.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { setForcedColors, setReducedMotion } from '../../../support/media.ts'
import { unlessWebkit } from '../../../support/browserSkips.ts'
import { waitForSettled } from '../../../support/settle.ts'

import type { TimelineItem, TimelineTone } from '@components/common/Timeline/types.ts'
import type { CSSProperties, ReactNode } from 'react'

const tones: TimelineTone[] = ['neutral', 'primary', 'success', 'warning', 'error', 'info']

const order: TimelineItem[] = [
  { value: 'placed', title: 'Pedido recebido', time: '9:41', description: 'Recebemos o seu pedido e já estamos separando os itens.' },
  { value: 'packed', title: 'Embalado', time: '11:02', description: 'Tudo certo na conferência.' },
  { value: 'shipped', title: 'Enviado', time: '14:20', current: true }
]

const everyTone: TimelineItem[] = tones.map((tone, index) => ({
  title: `Evento ${tone}`,
  tone,
  time: `${9 + index}:00`,
  description: `Descrição do evento ${tone}`,
  current: index === 3,
  icon: index % 2 === 1 ? <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" strokeWidth="2" /></svg> : undefined
}))

const surfaces = ['surface', 'background', 'surface-container-low', 'surface-container', 'surface-container-high'] as const

const longWord = 'supercalifragilisticexpialidocious'.repeat(3)

const part = (name: string, index = 0, root: ParentNode = document.body) => root.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)[index]

const parts = (name: string, root: ParentNode = document.body) => [...root.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)]

const rect = (element: Element) => element.getBoundingClientRect()

const middleY = (box: DOMRect) => (box.top + box.bottom) / 2

const middleX = (box: DOMRect) => (box.left + box.right) / 2

const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize)

const surface = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--enchase-color-${name}`).trim()

const paintBody = () => {
  document.body.style.backgroundColor = 'var(--enchase-color-background)'
  document.body.style.color = 'var(--enchase-color-text-primary)'
}

const Box = ({ width, children, dir }: { width: number; children: ReactNode; dir?: 'rtl' | 'ltr' }) => (
  <div data-testid="box" dir={dir} style={{ inlineSize: width }}>
    {children}
  </div>
)

const noSidewaysScroll = () => {
  const box = document.querySelector<HTMLElement>('[data-testid="box"]') as HTMLElement

  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)

  for (const timeline of parts('timeline')) {
    expect(timeline.scrollWidth).toBeLessThanOrEqual(timeline.clientWidth)

    for (const element of timeline.querySelectorAll('[data-slot^="timeline-"]')) {
      expect(rect(element).right, element.getAttribute('data-slot') ?? '').toBeLessThanOrEqual(rect(timeline).right + 0.5)
      expect(rect(element).left, element.getAttribute('data-slot') ?? '').toBeGreaterThanOrEqual(rect(timeline).left - 0.5)
    }
  }
}

afterEach(async () => {
  await setForcedColors('none')
  await setReducedMotion('no-preference')
})

describe('Timeline stacked in a real browser', () => {
  it('lays the items in a column, in order, with the marker at the start of its title', () => {
    renderInBrowser(
      <Box width={480}>
        <Timeline items={order} />
      </Box>
    )
    const items = parts('timeline-item')
    const markers = parts('timeline-marker')
    const titles = parts('timeline-title')

    expect(items).toHaveLength(3)

    for (let index = 1; index < items.length; index += 1) expect(rect(items[index]).top).toBeGreaterThanOrEqual(rect(items[index - 1]).bottom - 0.5)

    expect(new Set(markers.map((marker) => Math.round(rect(marker).left))).size).toBe(1)

    markers.forEach((marker, index) => {
      expect(rect(marker).right, `marker ${index} before its title`).toBeLessThan(rect(titles[index]).left)
      expect(Math.abs(middleY(rect(marker)) - middleY(rect(titles[index]))), `marker ${index} at the height of its title`).toBeLessThanOrEqual(1.5)
    })

    noSidewaysScroll()
  })

  it('puts the time under the title, in the same column, and the description under the time', () => {
    renderInBrowser(
      <Box width={480}>
        <Timeline items={order} />
      </Box>
    )
    const [item] = parts('timeline-item')
    const title = rect(part('timeline-title', 0, item))
    const time = rect(part('timeline-time', 0, item))
    const description = rect(part('timeline-description', 0, item))

    expect(time.top).toBeGreaterThanOrEqual(title.bottom - 0.5)
    expect(Math.abs(time.left - title.left)).toBeLessThanOrEqual(0.5)
    expect(description.top).toBeGreaterThanOrEqual(time.bottom - 0.5)
    expect(Math.abs(description.left - title.left)).toBeLessThanOrEqual(0.5)
  })

  it('draws a connector from under the marker to the next marker, centered on it, and none after the last item', () => {
    renderInBrowser(
      <Box width={480}>
        <Timeline items={order} />
      </Box>
    )
    const markers = parts('timeline-marker')
    const connectors = parts('timeline-connector')

    expect(connectors).toHaveLength(2)

    connectors.forEach((connector, index) => {
      const box = rect(connector)

      expect(box.top, `connector ${index} starts under its marker`).toBeGreaterThanOrEqual(rect(markers[index]).bottom)
      expect(box.top - rect(markers[index]).bottom, `connector ${index} keeps the gap`).toBeCloseTo(0.25 * rem(), 0)
      expect(rect(markers[index + 1]).top - box.bottom, `connector ${index} stops before the next marker`).toBeCloseTo(0.25 * rem(), 0)
      expect(box.width).toBeCloseTo(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--enchase-border-width-strong')), 0)
      expect(Math.abs(middleX(box) - middleX(rect(markers[index]))), `connector ${index} sits on the middle of the markers`).toBeLessThanOrEqual(0.5)
    })

    expect(part('timeline-item', 2).querySelector('[data-slot="timeline-connector"]')).toBeNull()
  })

  it('keeps the connector as tall as the content of the item, however long it is', () => {
    renderInBrowser(
      <Box width={320}>
        <Timeline items={[{ title: 'Primeiro', description: 'Uma descrição que quebra em várias linhas dentro de uma coluna estreita, para o item crescer bastante.', content: <p style={{ margin: 0 }}>Conteúdo livre embaixo.</p> }, { title: 'Segundo' }]} />
      </Box>
    )
    const [item] = parts('timeline-item')
    const connector = rect(part('timeline-connector'))
    const next = rect(part('timeline-marker', 1))

    expect(rect(item).height).toBeGreaterThan(8 * rem())
    expect(next.top - connector.bottom).toBeCloseTo(0.25 * rem(), 0)
  })

  it('measures the marker, the spacing and the text of each size', () => {
    renderInBrowser(
      <Box width={480}>
        <Timeline items={order} size="md" />
        <Timeline items={order} size="sm" />
      </Box>
    )
    const [md, sm] = parts('timeline')
    const first = (root: HTMLElement, slot: string) => part(slot, 0, root)
    const size = (root: HTMLElement) => rect(first(root, 'timeline-marker'))

    expect(size(md).width).toBeCloseTo(1.5 * rem(), 0)
    expect(size(md).height).toBeCloseTo(1.5 * rem(), 0)
    expect(size(sm).width).toBeCloseTo(1.25 * rem(), 0)
    expect(parseFloat(getComputedStyle(first(md, 'timeline-title')).fontSize)).toBeGreaterThan(parseFloat(getComputedStyle(first(sm, 'timeline-title')).fontSize))
    expect(parseFloat(getComputedStyle(first(md, 'timeline-time')).fontSize)).toBeGreaterThan(parseFloat(getComputedStyle(first(sm, 'timeline-time')).fontSize))
    expect(parseFloat(getComputedStyle(first(md, 'timeline-description')).fontSize)).toBeGreaterThan(parseFloat(getComputedStyle(first(sm, 'timeline-description')).fontSize))
    expect(rect(md).height).toBeGreaterThan(rect(sm).height)

    for (const root of [md, sm]) expect(Math.abs(middleY(size(root)) - middleY(rect(first(root, 'timeline-title')))), 'marker at the height of the title').toBeLessThanOrEqual(1.5)
  })

  it('keeps the look of the title when it is drawn as <h2> or as <p>', () => {
    renderInBrowser(
      <Box width={480}>
        <Timeline items={order} titleAs="h2" />
        <Timeline items={order} titleAs="p" />
      </Box>
    )
    const [heading, paragraph] = parts('timeline-title').filter((_, index) => index % 3 === 0)
    const look = (element: HTMLElement) => {
      const style = getComputedStyle(element)

      return [style.marginBlockStart, style.marginBlockEnd, style.fontWeight, style.fontSize, style.lineHeight, style.color]
    }

    expect(heading.tagName).toBe('H2')
    expect(paragraph.tagName).toBe('P')
    expect(look(heading)).toEqual(look(paragraph))
    expect(getComputedStyle(heading).marginBlockStart).toBe('0px')
  })

  it('draws the current item with a filled marker and a heavier title', () => {
    renderInBrowser(
      <Box width={480}>
        <Timeline items={order} />
      </Box>
    )
    const [first, , current] = parts('timeline-marker')
    const [firstTitle, , currentTitle] = parts('timeline-title')

    expect(getComputedStyle(first).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(current).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(current).backgroundColor).toBe(getComputedStyle(current).borderTopColor)
    expect(getComputedStyle(current).color).not.toBe(getComputedStyle(first).color)
    expect(parseInt(getComputedStyle(currentTitle).fontWeight)).toBeGreaterThan(parseInt(getComputedStyle(firstTitle).fontWeight))
  })

  it('paints the marker with the color of the tone and nothing else of the item', () => {
    renderInBrowser(
      <Box width={480}>
        <span data-testid="primary" style={{ color: 'var(--enchase-color-primary)' }} />
        <span data-testid="error" style={{ color: 'var(--enchase-color-error)' }} />
        <Timeline items={tones.map((tone) => ({ title: tone, tone, time: 'now' }))} />
      </Box>
    )
    const colors = parts('timeline-marker').map((marker) => getComputedStyle(marker).borderTopColor)
    const titleColors = parts('timeline-title').map((title) => getComputedStyle(title).color)
    const probe = (name: string) => getComputedStyle(document.querySelector(`[data-testid="${name}"]`) as HTMLElement).color

    expect(new Set(colors).size).toBe(tones.length)
    expect(new Set(titleColors).size).toBe(1)
    expect(colors[1]).toBe(probe('primary'))
    expect(colors[4]).toBe(probe('error'))
  })

  it('draws a dot in a marker without an icon, and the icon alone in one that has it', () => {
    renderInBrowser(
      <Box width={480}>
        <Timeline items={[{ title: 'Ponto' }, { title: 'Ícone', icon: <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6" /></svg> }]} />
      </Box>
    )
    const [dot, icon] = parts('timeline-marker')

    expect(getComputedStyle(dot, '::before').content).not.toBe('none')
    expect(parseFloat(getComputedStyle(dot, '::before').width)).toBeCloseTo(0.75 * rem(), 0)
    expect(getComputedStyle(icon, '::before').content).toBe('none')
    expect(rect(icon.querySelector('svg') as SVGElement).width).toBeCloseTo(0.5625 * 1.5 * rem(), 0)
  })

  it('stays in one piece with long words, long content and a wide free content', () => {
    renderInBrowser(
      <Box width={320}>
        <Timeline
          items={[
            { title: `Título com ${longWord}`, time: longWord, description: `Descrição com ${longWord}`, content: <div style={{ overflowWrap: 'anywhere' }}>{longWord}</div> },
            { title: 'Fim' }
          ]}
        />
      </Box>
    )

    noSidewaysScroll()
  })
})

describe('Timeline split in a real browser', () => {
  it('puts the time in a column before the rail, the marker in the middle and the text after it', () => {
    renderInBrowser(
      <Box width={640}>
        <Timeline items={order} layout="split" />
      </Box>
    )
    const times = parts('timeline-time')
    const markers = parts('timeline-marker')
    const titles = parts('timeline-title')

    expect(new Set(markers.map((marker) => Math.round(rect(marker).left))).size).toBe(1)
    expect(new Set(times.map((time) => Math.round(rect(time).left))).size).toBe(1)
    expect(new Set(titles.map((title) => Math.round(rect(title).left))).size).toBe(1)

    markers.forEach((marker, index) => {
      expect(rect(times[index]).right, `time ${index} before the marker`).toBeLessThan(rect(marker).left)
      expect(rect(titles[index]).left, `title ${index} after the marker`).toBeGreaterThan(rect(marker).right)
      expect(Math.abs(middleY(rect(times[index])) - middleY(rect(marker))), `time ${index} at the height of the marker`).toBeLessThanOrEqual(1.5)
      expect(Math.abs(middleY(rect(titles[index])) - middleY(rect(marker))), `title ${index} at the height of the marker`).toBeLessThanOrEqual(1.5)
    })

    expect(rect(times[0]).width).toBeCloseTo(8 * rem(), 0)
    expect(getComputedStyle(times[0]).textAlign).toBe('end')

    noSidewaysScroll()
  })

  it('keeps the description and the free content under the title, in the text column', () => {
    renderInBrowser(
      <Box width={640}>
        <Timeline items={[{ title: 'Revisão', time: 'ontem', description: 'Pedimos mudanças.', content: <p style={{ margin: 0 }}>Veja os comentários.</p> }, { title: 'Aberto' }]} layout="split" />
      </Box>
    )
    const title = rect(part('timeline-title'))
    const description = rect(part('timeline-description'))
    const content = rect(part('timeline-content'))

    expect(Math.abs(description.left - title.left)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(content.left - title.left)).toBeLessThanOrEqual(0.5)
    expect(description.top).toBeGreaterThanOrEqual(title.bottom - 0.5)
    expect(content.top).toBeGreaterThanOrEqual(description.bottom - 0.5)
  })

  it('keeps the column of the time when an item has no time', () => {
    renderInBrowser(
      <Box width={640}>
        <Timeline items={[{ title: 'Com tempo', time: '9:41' }, { title: 'Sem tempo' }]} layout="split" />
      </Box>
    )
    const [first, second] = parts('timeline-title')

    expect(Math.abs(rect(first).left - rect(second).left)).toBeLessThanOrEqual(0.5)
    expect(rect(first).left - rect(part('timeline-item')).left).toBeGreaterThan(8 * rem())
  })

  it('becomes stacked by itself in a container narrower than 30rem, whatever the size of the window', () => {
    renderInBrowser(
      <>
        <Box width={480}>
          <Timeline items={order} layout="split" ariaLabel="wide" />
        </Box>
        <Box width={479}>
          <Timeline items={order} layout="split" ariaLabel="narrow" />
        </Box>
      </>
    )
    const [wide, narrow] = parts('timeline')
    const columns = (root: HTMLElement) => {
      const time = rect(part('timeline-time', 0, root))
      const marker = rect(part('timeline-marker', 0, root))

      return { beforeTheRail: time.right <= marker.left, under: time.top >= rect(part('timeline-title', 0, root)).bottom - 0.5 }
    }

    expect(window.innerWidth).toBeGreaterThan(1000)
    expect(columns(wide)).toEqual({ beforeTheRail: true, under: false })
    expect(columns(narrow)).toEqual({ beforeTheRail: false, under: true })
    expect(getComputedStyle(wide).containerType).toBe('inline-size')
  })

  it('follows the width of its own container when the box is resized', async () => {
    renderInBrowser(
      <Box width={640}>
        <Timeline items={order} layout="split" />
      </Box>
    )
    const box = document.querySelector<HTMLElement>('[data-testid="box"]') as HTMLElement
    const time = part('timeline-time')
    const title = part('timeline-title')
    const under = () => rect(time).top >= rect(title).bottom - 0.5

    expect(under()).toBe(false)

    box.style.inlineSize = '320px'

    await expect.poll(under).toBe(true)

    box.style.inlineSize = '640px'

    await expect.poll(under).toBe(false)
  })

  it('is stacked at 320 px with no sideways scroll, with long text', () => {
    renderInBrowser(
      <Box width={320}>
        <Timeline layout="split" items={[{ title: `Título ${longWord}`, time: longWord, description: longWord, content: longWord }, { title: 'Fim', time: 'agora' }]} />
      </Box>
    )

    noSidewaysScroll()
  })

  it('lets the hook change the width of the column of the time', () => {
    renderInBrowser(
      <div style={{ '--enchase-timeline-time-width': '12rem' } as CSSProperties}>
        <Box width={640}>
          <Timeline items={order} layout="split" />
        </Box>
      </div>
    )

    expect(rect(part('timeline-time')).width).toBeCloseTo(12 * rem(), 0)
  })
})

describe('Timeline in RTL', () => {
  it('mirrors the stacked layout: the marker at the right of the title, and the connector under it', () => {
    renderInBrowser(
      <Box width={480} dir="rtl">
        <Timeline items={order} />
      </Box>
    )
    const markers = parts('timeline-marker')
    const titles = parts('timeline-title')
    const box = rect(document.querySelector('[data-testid="box"]') as HTMLElement)

    expect(Math.abs(rect(markers[0]).right - box.right)).toBeLessThanOrEqual(0.5)

    markers.forEach((marker, index) => expect(rect(marker).left, `marker ${index} after its title`).toBeGreaterThan(rect(titles[index]).right))

    parts('timeline-connector').forEach((connector, index) => expect(Math.abs(middleX(rect(connector)) - middleX(rect(markers[index]))), `connector ${index}`).toBeLessThanOrEqual(0.5))

    noSidewaysScroll()
  })

  it('mirrors the split layout: the time at the right of the rail and the text at its left', () => {
    renderInBrowser(
      <>
        <Box width={640} dir="ltr">
          <Timeline items={order} layout="split" ariaLabel="ltr" />
        </Box>
        <Box width={640} dir="rtl">
          <Timeline items={order} layout="split" ariaLabel="rtl" />
        </Box>
      </>
    )
    const [ltr, rtl] = parts('timeline')
    const box = (root: HTMLElement) => rect(root)
    const at = (root: HTMLElement, name: string) => rect(part(name, 0, root))

    expect(at(ltr, 'timeline-time').right).toBeLessThan(at(ltr, 'timeline-marker').left)
    expect(at(ltr, 'timeline-title').left).toBeGreaterThan(at(ltr, 'timeline-marker').right)
    expect(at(rtl, 'timeline-time').left).toBeGreaterThan(at(rtl, 'timeline-marker').right)
    expect(at(rtl, 'timeline-title').right).toBeLessThan(at(rtl, 'timeline-marker').left)
    expect(Math.abs(at(rtl, 'timeline-time').right - box(rtl).right)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(at(ltr, 'timeline-time').left - box(ltr).left)).toBeLessThanOrEqual(0.5)
    expect(getComputedStyle(part('timeline-time', 0, rtl)).textAlign).toBe('end')
    expect(getComputedStyle(part('timeline-time', 0, rtl)).direction).toBe('rtl')
  })
})

describe('Timeline hooks in a real browser', () => {
  it('lets the hooks change the marker, the connector, the colors, the fonts and the spacing', () => {
    const style = {
      '--enchase-timeline-marker-size-md': '2rem',
      '--enchase-timeline-marker-border-width': '4px',
      '--enchase-timeline-marker-color-primary': 'rgb(1, 2, 3)',
      '--enchase-timeline-marker-background': 'rgb(9, 9, 9)',
      '--enchase-timeline-connector-background': 'rgb(4, 5, 6)',
      '--enchase-timeline-connector-size': '5px',
      '--enchase-timeline-title-color': 'rgb(7, 8, 9)',
      '--enchase-timeline-title-font-size-md': '2rem',
      '--enchase-timeline-time-color': 'rgb(10, 11, 12)',
      '--enchase-timeline-description-color': 'rgb(13, 14, 15)',
      '--enchase-timeline-item-gap-md': '3rem',
      '--enchase-timeline-item-column-gap': '2rem'
    } as CSSProperties

    renderInBrowser(
      <div style={style}>
        <Box width={480}>
          <Timeline items={[{ title: 'A', time: 'agora', description: 'd', tone: 'primary' }, { title: 'B', tone: 'primary' }]} />
        </Box>
      </div>
    )
    const marker = part('timeline-marker')
    const items = parts('timeline-item')

    expect(rect(marker).width).toBeCloseTo(2 * rem(), 0)
    expect(getComputedStyle(marker).borderTopWidth).toBe('4px')
    expect(getComputedStyle(marker).borderTopColor).toBe('rgb(1, 2, 3)')
    expect(getComputedStyle(marker).backgroundColor).toBe('rgb(9, 9, 9)')
    expect(getComputedStyle(part('timeline-connector')).backgroundColor).toBe('rgb(4, 5, 6)')
    expect(rect(part('timeline-connector')).width).toBeCloseTo(5, 0)
    expect(getComputedStyle(part('timeline-title')).color).toBe('rgb(7, 8, 9)')
    expect(getComputedStyle(part('timeline-title')).fontSize).toBe(`${2 * rem()}px`)
    expect(getComputedStyle(part('timeline-time')).color).toBe('rgb(10, 11, 12)')
    expect(getComputedStyle(part('timeline-description')).color).toBe('rgb(13, 14, 15)')
    expect(parseFloat(getComputedStyle(items[0]).paddingBlockEnd)).toBeCloseTo(3 * rem(), 0)
    expect(parseFloat(getComputedStyle(items[0]).columnGap)).toBeCloseTo(2 * rem(), 0)
  })

  it('lets the hooks of the current marker change its fill and its glyph', () => {
    const style = { '--enchase-timeline-marker-background-current': 'rgb(1, 1, 1)', '--enchase-timeline-marker-color-info-current': 'rgb(250, 250, 250)' } as CSSProperties

    renderInBrowser(
      <div style={style}>
        <Box width={480}>
          <Timeline items={[{ title: 'A', tone: 'info', current: true }]} />
        </Box>
      </div>
    )

    expect(getComputedStyle(part('timeline-marker')).backgroundColor).toBe('rgb(1, 1, 1)')
    expect(getComputedStyle(part('timeline-marker')).color).toBe('rgb(250, 250, 250)')
  })

  it('has no animation and no transition on any part', () => {
    renderInBrowser(
      <Box width={480}>
        <Timeline items={everyTone} />
      </Box>
    )

    for (const element of document.body.querySelectorAll('[data-slot^="timeline"]')) {
      const style = getComputedStyle(element)

      expect(style.animationName, element.getAttribute('data-slot') ?? '').toBe('none')
      expect(parseFloat(style.transitionDuration), element.getAttribute('data-slot') ?? '').toBe(0)
      expect(style.transform).toBe('none')
    }
  })

  it('takes nothing to the tab order', () => {
    renderInBrowser(
      <Box width={480}>
        <Timeline items={order} />
      </Box>
    )

    for (const element of document.body.querySelectorAll('[data-slot^="timeline"]')) expect((element as HTMLElement).tabIndex, element.getAttribute('data-slot') ?? '').toBe(-1)
  })
})

describe('Timeline in forced colors', () => {
  const run = unlessWebkit('forcedColors') ? it : it.skip

  run('keeps every marker and every connector visible', async () => {
    renderInBrowser(
      <Box width={480}>
        <Timeline items={everyTone} />
      </Box>
    )

    await setForcedColors('active')

    for (const marker of parts('timeline-marker')) {
      expect(getComputedStyle(marker).borderTopWidth).not.toBe('0px')
      expect(getComputedStyle(marker).borderTopColor).not.toBe('rgba(0, 0, 0, 0)')
    }

    for (const connector of parts('timeline-connector')) {
      expect(getComputedStyle(connector).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
      expect(rect(connector).width).toBeGreaterThan(0)
    }
  })

  run('draws the dot of a marker in a system color, so it does not vanish', async () => {
    renderInBrowser(
      <Box width={480}>
        <Timeline items={[{ title: 'A' }, { title: 'B', current: true }, { title: 'C' }]} />
      </Box>
    )

    await setForcedColors('active')
    const [resting, current] = parts('timeline-marker')

    expect(getComputedStyle(resting, '::before').backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(current, '::before').backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
  })

  run('fills the current marker with a system color that the others do not use', async () => {
    renderInBrowser(
      <Box width={480}>
        <Timeline items={[{ title: 'A' }, { title: 'B', current: true }, { title: 'C' }]} />
      </Box>
    )

    await setForcedColors('active')
    const [first, current] = parts('timeline-marker')

    expect(getComputedStyle(current).backgroundColor).not.toBe(getComputedStyle(first).backgroundColor)
    expect(getComputedStyle(current).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
  })
})

describe('Timeline colors in a real browser', () => {
  const combinations = builtInStyleEntries.flatMap(([name, style]) => (['light', 'dark'] as const).map((mode) => [name, mode, style] as const))

  it.each(combinations)('keeps every text at 4.5:1 and every marker at its minimum on the %s style in the %s theme', async (_name, mode, style) => {
    paintBody()
    renderInBrowser(
      <Box width={640}>
        <Timeline items={everyTone} layout="split" />
        <Timeline items={everyTone.map((item) => ({ ...item, current: !item.current }))} size="sm" />
      </Box>,
      'never',
      mode,
      { style }
    )
    await waitForSettled(() => document.body)
    const ratio = (foreground: string, background: string) => contrastRatio(foreground, background)
    const colorOf = (element: HTMLElement) => getComputedStyle(element).color
    const fillOf = (element: HTMLElement) => getComputedStyle(element).backgroundColor

    for (const slot of ['timeline-title', 'timeline-time', 'timeline-description']) {
      for (const element of parts(slot)) for (const name of surfaces) expect(ratio(colorOf(element), surface(name)), `${slot} on ${name}`).toBeGreaterThanOrEqual(4.5)
    }

    for (const marker of parts('timeline-marker')) {
      const current = marker.closest('[data-current]') !== null
      const tone = marker.closest('[data-tone]')?.getAttribute('data-tone') ?? ''

      if (current) {
        expect(ratio(colorOf(marker), fillOf(marker)), `glyph of the current ${tone} marker on its fill`).toBeGreaterThanOrEqual(4.5)
        expect(fillOf(marker)).toBe(getComputedStyle(marker).borderTopColor)

        for (const name of surfaces) expect(ratio(fillOf(marker), surface(name)), `fill of the current ${tone} marker on ${name}`).toBeGreaterThanOrEqual(3)

        continue
      }

      for (const name of surfaces) {
        expect(ratio(colorOf(marker), surface(name)), `glyph of the ${tone} marker on ${name}`).toBeGreaterThanOrEqual(4.5)
        expect(ratio(getComputedStyle(marker).borderTopColor, surface(name)), `border of the ${tone} marker on ${name}`).toBeGreaterThanOrEqual(3)
      }
    }

    for (const connector of parts('timeline-connector')) for (const name of surfaces) expect(ratio(fillOf(connector), surface(name)), `connector on ${name}`).toBeGreaterThanOrEqual(3)
  })

  it.each(combinations)('has no accessibility violations on the %s style in the %s theme, in each layout and size', async (_name, mode, style) => {
    paintBody()
    renderInBrowser(
      <main>
        <Box width={800}>
          <Timeline ariaLabel="Wide, stacked" items={everyTone} />
          <Timeline ariaLabel="Wide, split" layout="split" items={everyTone} />
          <Timeline ariaLabel="Wide, small" size="sm" titleAs="h2" items={everyTone} />
        </Box>
        <Box width={320}>
          <Timeline ariaLabel="Narrow, split" layout="split" items={everyTone} />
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
