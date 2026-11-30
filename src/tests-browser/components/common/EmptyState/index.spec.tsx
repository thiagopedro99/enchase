import { describe, expect, it } from 'vitest'

import { Button } from '@components/common/Button/index.tsx'
import { EmptyState } from '@components/common/EmptyState/index.tsx'
import { accessibilityViolations } from '../../../support/axe.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { waitForSettled } from '../../../support/settle.ts'

import type { CSSProperties } from 'react'

const sizes = ['sm', 'md', 'lg'] as const

const slotOf = (root: ParentNode, name: string) => root.querySelector<HTMLElement>(`[data-slot="${name}"]`) as HTMLElement

const roots = () => [...document.body.querySelectorAll<HTMLElement>('[data-slot="empty-state"]')]

const icon = <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" />

const longWord = 'supercalifragilisticexpialidocious'.repeat(3)

describe('EmptyState in a real browser', () => {
  it('does not scroll sideways in a 320 px container, with long text and unbreakable words', () => {
    renderInBrowser(
      <div data-testid="box" style={{ inlineSize: 320, overflow: 'auto' }}>
        <EmptyState
          size="lg"
          icon={icon}
          title={`Nenhum resultado para ${longWord}`}
          description={`Nada combina com ${longWord}. Tente outra palavra ou limpe os filtros para ver tudo outra vez.`}
          actions={
            <>
              <Button>Limpar todos os filtros</Button>
              <Button variant="outline">Criar um cartão novo</Button>
            </>
          }
        />
      </div>
    )
    const box = document.querySelector<HTMLElement>('[data-testid="box"]') as HTMLElement
    const [root] = roots()

    expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)

    const bounds = box.getBoundingClientRect()

    for (const part of ['empty-state-title', 'empty-state-description', 'empty-state-actions']) {
      const rect = slotOf(root, part).getBoundingClientRect()

      expect(rect.left, part).toBeGreaterThanOrEqual(bounds.left - 0.5)
      expect(rect.right, part).toBeLessThanOrEqual(bounds.right + 0.5)
    }
  })

  it('wraps the actions onto another line when they do not fit', () => {
    renderInBrowser(
      <div style={{ inlineSize: 320 }}>
        <EmptyState
          title="Nenhum cartão"
          actions={
            <>
              <Button>Criar cartão</Button>
              <Button variant="outline">Importar do arquivo</Button>
              <Button variant="ghost">Saiba mais</Button>
            </>
          }
        />
      </div>
    )
    const actions = slotOf(document.body, 'empty-state-actions')
    const rects = [...actions.children].map((child) => child.getBoundingClientRect())
    const tops = new Set(rects.map((rect) => Math.round(rect.top)))
    const bounds = actions.getBoundingClientRect()

    expect(getComputedStyle(actions).flexWrap).toBe('wrap')
    expect(tops.size).toBeGreaterThan(1)

    for (const rect of rects) {
      expect(rect.left).toBeGreaterThanOrEqual(bounds.left - 0.5)
      expect(rect.right).toBeLessThanOrEqual(bounds.right + 0.5)
    }
  })

  it('keeps the actions on one line when they fit', () => {
    renderInBrowser(
      <div style={{ inlineSize: 640 }}>
        <EmptyState
          title="Nenhum cartão"
          actions={
            <>
              <Button>Criar cartão</Button>
              <Button variant="outline">Saiba mais</Button>
            </>
          }
        />
      </div>
    )
    const tops = new Set([...slotOf(document.body, 'empty-state-actions').children].map((child) => Math.round(child.getBoundingClientRect().top)))

    expect(tops.size).toBe(1)
  })

  it('centers every part with align="center"', () => {
    renderInBrowser(
      <div style={{ inlineSize: 480 }}>
        <EmptyState icon={icon} title="Nenhum cartão" description="Crie o primeiro." actions={<Button>Criar</Button>} />
      </div>
    )
    const [root] = roots()
    const middle = (element: HTMLElement) => {
      const rect = element.getBoundingClientRect()

      return (rect.left + rect.right) / 2
    }
    const expected = middle(root)

    for (const part of ['empty-state-icon', 'empty-state-title', 'empty-state-description', 'empty-state-actions']) expect(Math.abs(middle(slotOf(root, part)) - expected), part).toBeLessThanOrEqual(1)

    expect(getComputedStyle(slotOf(root, 'empty-state-title')).textAlign).toBe('center')
  })

  it('puts every part at the start with align="start", and mirrors it in RTL', () => {
    renderInBrowser(
      <>
        <div dir="ltr" style={{ inlineSize: 480 }}>
          <EmptyState align="start" icon={icon} title="Nenhum cartão" description="Crie o primeiro." actions={<Button>Criar</Button>} />
        </div>
        <div dir="rtl" style={{ inlineSize: 480 }}>
          <EmptyState align="start" icon={icon} title="Nenhum cartão" description="Crie o primeiro." actions={<Button>Criar</Button>} />
        </div>
      </>
    )
    const [ltr, rtl] = roots()
    const parts = ['empty-state-icon', 'empty-state-title', 'empty-state-description', 'empty-state-actions']

    const ltrEdge = ltr.getBoundingClientRect().left + parseFloat(getComputedStyle(ltr).paddingLeft)
    const rtlEdge = rtl.getBoundingClientRect().right - parseFloat(getComputedStyle(rtl).paddingRight)

    for (const part of parts) {
      expect(Math.abs(slotOf(ltr, part).getBoundingClientRect().left - ltrEdge), `${part} in LTR`).toBeLessThanOrEqual(1)
      expect(Math.abs(slotOf(rtl, part).getBoundingClientRect().right - rtlEdge), `${part} in RTL`).toBeLessThanOrEqual(1)
    }

    expect(getComputedStyle(slotOf(ltr, 'empty-state-title')).textAlign).toBe('start')
    expect(getComputedStyle(slotOf(rtl, 'empty-state-title')).textAlign).toBe('start')
    expect(getComputedStyle(slotOf(rtl, 'empty-state-title')).direction).toBe('rtl')
  })

  it('measures more in each size: the icon box, the fonts, the padding and the whole block', () => {
    renderInBrowser(
      <div style={{ inlineSize: 640 }}>
        {sizes.map((size) => (
          <EmptyState key={size} size={size} icon={icon} title="Nenhum cartão" description="Crie o primeiro cartão para começar." actions={<Button>Criar</Button>} />
        ))}
      </div>
    )
    const measures = roots().map((root) => {
      const iconBox = slotOf(root, 'empty-state-icon').getBoundingClientRect()

      return {
        icon: iconBox.width,
        iconHeight: iconBox.height,
        title: parseFloat(getComputedStyle(slotOf(root, 'empty-state-title')).fontSize),
        description: parseFloat(getComputedStyle(slotOf(root, 'empty-state-description')).fontSize),
        padding: parseFloat(getComputedStyle(root).paddingBlockStart),
        height: root.getBoundingClientRect().height
      }
    })

    for (const key of ['icon', 'title', 'description', 'padding', 'height'] as const) {
      expect(measures[0][key], `${key} sm < md`).toBeLessThan(measures[1][key])
      expect(measures[1][key], `${key} md < lg`).toBeLessThan(measures[2][key])
    }

    for (const measure of measures) expect(measure.iconHeight).toBe(measure.icon)
  })

  it('has the padding and the icon box of the md size by default', () => {
    renderInBrowser(<EmptyState title="Nenhum cartão" icon={icon} description="Texto" />)
    const [root] = roots()
    const rootStyle = getComputedStyle(document.documentElement)
    const rem = parseFloat(rootStyle.fontSize)

    expect(parseFloat(getComputedStyle(root).paddingBlockStart)).toBeCloseTo(2 * rem)
    expect(slotOf(root, 'empty-state-icon').getBoundingClientRect().width).toBeCloseTo(3 * rem)
  })

  it('lets the hooks change the icon box, the fonts, the colors and the reading width', () => {
    const style = {
      '--enchase-empty-state-icon-size-md': '5rem',
      '--enchase-empty-state-title-font-size-md': '2rem',
      '--enchase-empty-state-title-color': 'rgb(1, 2, 3)',
      '--enchase-empty-state-description-color': 'rgb(4, 5, 6)',
      '--enchase-empty-state-description-max-width': '10rem',
      '--enchase-empty-state-icon-background': 'rgb(7, 8, 9)',
      '--enchase-empty-state-gap': '2rem'
    } as CSSProperties

    renderInBrowser(
      <div style={{ inlineSize: 640, ...style }}>
        <EmptyState icon={icon} title="Nenhum cartão" description="Crie o primeiro cartão para começar a organizar o trabalho do seu time." />
      </div>
    )
    const [root] = roots()
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    const description = slotOf(root, 'empty-state-description')

    expect(slotOf(root, 'empty-state-icon').getBoundingClientRect().width).toBeCloseTo(5 * rem)
    expect(getComputedStyle(slotOf(root, 'empty-state-title')).fontSize).toBe(`${2 * rem}px`)
    expect(getComputedStyle(slotOf(root, 'empty-state-title')).color).toBe('rgb(1, 2, 3)')
    expect(getComputedStyle(description).color).toBe('rgb(4, 5, 6)')
    expect(getComputedStyle(slotOf(root, 'empty-state-icon')).backgroundColor).toBe('rgb(7, 8, 9)')
    expect(description.getBoundingClientRect().width).toBeLessThanOrEqual(10 * rem + 0.5)
    expect(getComputedStyle(root).rowGap).toBe(`${2 * rem}px`)
  })

  it('stops the description at a reading width and keeps it centered', () => {
    renderInBrowser(
      <div style={{ inlineSize: 1000 }}>
        <EmptyState title="Nenhum cartão" description={'Crie o primeiro cartão para começar a organizar o trabalho do seu time. '.repeat(6)} />
      </div>
    )
    const [root] = roots()
    const description = slotOf(root, 'empty-state-description').getBoundingClientRect()
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    const bounds = root.getBoundingClientRect()

    expect(description.width).toBeLessThanOrEqual(28 * rem + 0.5)
    expect(Math.abs((description.left + description.right) / 2 - (bounds.left + bounds.right) / 2)).toBeLessThanOrEqual(1)
  })

  it.each(['h2', 'p'] as const)('keeps the look of the title when it is drawn as <%s>', (tag) => {
    renderInBrowser(<EmptyState title="Nenhum cartão" titleAs={tag} />)
    const title = slotOf(document.body, 'empty-state-title')
    const style = getComputedStyle(title)

    expect(title.tagName.toLowerCase()).toBe(tag)
    expect(style.marginBlockStart).toBe('0px')
    expect(style.marginBlockEnd).toBe('0px')
    expect(style.fontWeight).toBe('600')
    expect(style.fontSize).toBe(`${1.375 * parseFloat(getComputedStyle(document.documentElement).fontSize)}px`)
  })

  it.each(['light', 'dark'] as const)('has no accessibility violations in the %s theme, with every part', async (mode) => {
    document.body.style.backgroundColor = 'var(--enchase-color-background)'
    document.body.style.color = 'var(--enchase-color-text-primary)'
    renderInBrowser(
      <main>
        {sizes.map((size) => (
          <EmptyState key={size} size={size} align={size === 'lg' ? 'start' : 'center'} icon={icon} titleAs="h2" title={`Título ${size}`} description={`Descrição ${size}`} actions={<Button>Ação {size}</Button>} />
        ))}
        <EmptyState role="status" title="Nenhum resultado" description="Tente outra palavra." />
      </main>,
      'never',
      mode
    )
    await waitForSettled(() => document.body)

    expect(await accessibilityViolations(document.body)).toEqual([])
  })
})
