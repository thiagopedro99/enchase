import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import { CodeBlock } from '@components/common/CodeBlock/index.tsx'
import { contrastRatio } from '@styles/theme/contrast.ts'
import { builtInStyleEntries } from '@tests/shared/fixtures/styles.ts'
import { accessibilityViolations } from '../../../support/axe.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { setForcedColors, setReducedMotion } from '../../../support/media.ts'
import { isChromium, unlessWebkit } from '../../../support/browserSkips.ts'
import { waitForSettled } from '../../../support/settle.ts'

import type { CSSProperties, ReactNode } from 'react'

const sample = "// total of the cart\nconst total = items.reduce((sum, item) => sum + item.price, 0)\nconsole.log('total', total)"

const highlighted = (
  <>
    <span data-token="comment">{'// total of the cart\n'}</span>
    <span data-token="keyword">const</span> <span data-token="variable">total</span> <span data-token="punctuation">=</span> <span data-token="variable">items</span>
    <span data-token="punctuation">.</span>
    <span data-token="function">reduce</span>
    <span data-token="punctuation">((</span>sum, item<span data-token="punctuation">)</span> <span data-token="keyword">=&gt;</span> sum <span data-token="punctuation">+</span> item.price<span data-token="punctuation">,</span> <span data-token="number">0</span>
    <span data-token="punctuation">)</span>
    {'\n'}
    <span data-token="variable">console</span>
    <span data-token="punctuation">.</span>
    <span data-token="function">log</span>
    <span data-token="punctuation">(</span>
    <span data-token="string">{"'total'"}</span>
    <span data-token="punctuation">,</span> total<span data-token="punctuation">)</span>
  </>
)

const tokens = ['keyword', 'string', 'comment', 'number', 'function', 'variable', 'punctuation'] as const

const surfaces = ['surface', 'background', 'surface-container-low', 'surface-container', 'surface-container-high'] as const

const longLine = `const message = '${'a very long line of code '.repeat(20)}'`

const longWord = `const ${'supercalifragilisticexpialidocious'.repeat(6)} = 1`

const part = (name: string, index = 0, root: ParentNode = document.body) => root.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)[index]

const parts = (name: string, root: ParentNode = document.body) => [...root.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)]

const rect = (element: Element) => element.getBoundingClientRect()

const middleY = (box: DOMRect) => (box.top + box.bottom) / 2

const unquoted = (text: string) => text.replace(/['"]/g, '')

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

const grantClipboard = () => {
  const written: string[] = []

  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: async (text: string) => {
        written.push(text)
      }
    }
  })

  return written
}

const denyClipboard = () =>
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: () => Promise.reject(new DOMException('Write permission denied.', 'NotAllowedError')) }
  })

const withoutClipboard = () => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined })

const noSidewaysScroll = () => {
  const box = document.querySelector<HTMLElement>('[data-testid="box"]') as HTMLElement

  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)

  for (const block of parts('code-block')) {
    expect(block.scrollWidth).toBeLessThanOrEqual(block.clientWidth)
    expect(rect(block).right).toBeLessThanOrEqual(rect(box).right + 0.5)
    expect(rect(block).left).toBeGreaterThanOrEqual(rect(box).left - 0.5)
  }
}

afterEach(async () => {
  Reflect.deleteProperty(navigator, 'clipboard')
  await setForcedColors('none')
  await setReducedMotion('no-preference')
})

describe('CodeBlock layout in a real browser', () => {
  it('stacks the bar over the code, with the label at the start and the language and the button at the end', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample} label="total.ts" language="TypeScript" />
      </Box>
    )
    const header = rect(part('code-block-header'))
    const label = rect(part('code-block-label'))
    const language = rect(part('code-block-language'))
    const copy = rect(part('code-block-copy'))
    const pre = rect(part('code-block-pre'))

    expect(pre.top).toBeGreaterThanOrEqual(header.bottom - 0.5)
    expect(label.left).toBeLessThan(language.left)
    expect(language.right).toBeLessThanOrEqual(copy.left + 0.5)
    expect(Math.abs(rect(part('code-block')).right - copy.right - parseFloat(getComputedStyle(part('code-block-header')).paddingRight) - parseFloat(getComputedStyle(part('code-block')).borderRightWidth))).toBeLessThanOrEqual(1)
    expect(Math.abs(middleY(label) - middleY(copy))).toBeLessThanOrEqual(2)
    expect(Math.abs(middleY(language) - middleY(copy))).toBeLessThanOrEqual(2)
    noSidewaysScroll()
  })

  it('pushes the language to the end when there is no label, beside the button or alone', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample} language="TypeScript" />
        <CodeBlock code={sample} language="TypeScript" copy={false} />
      </Box>
    )
    const [withCopy, alone] = parts('code-block')
    const language = (block: HTMLElement) => rect(part('code-block-language', 0, block))
    const inner = (block: HTMLElement) => rect(block).right - parseFloat(getComputedStyle(block).borderRightWidth) - parseFloat(getComputedStyle(part('code-block-header', 0, block)).paddingRight)

    expect(language(withCopy).right).toBeLessThanOrEqual(rect(part('code-block-copy', 0, withCopy)).left + 0.5)
    expect(rect(part('code-block-copy', 0, withCopy)).left - language(withCopy).right).toBeLessThanOrEqual(parseFloat(getComputedStyle(part('code-block-header', 0, withCopy)).columnGap) + 0.5)
    expect(Math.abs(inner(alone) - language(alone).right)).toBeLessThanOrEqual(1)
    expect(language(alone).left).toBeGreaterThan(rect(alone).left + 10 * rem())
  })

  it('gives the bar the same height with the button, with a label alone and with a language alone', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample} label="total.ts" />
        <CodeBlock code={sample} label="total.ts" copy={false} />
        <CodeBlock code={sample} language="ts" copy={false} />
      </Box>
    )
    const heights = parts('code-block-header').map((header) => rect(header).height)

    expect(heights).toHaveLength(3)
    expect(Math.abs(heights[0] - heights[1])).toBeLessThanOrEqual(0.5)
    expect(Math.abs(heights[0] - heights[2])).toBeLessThanOrEqual(0.5)
  })

  it('has no bar when there is nothing to put in it', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample} copy={false} />
      </Box>
    )

    expect(part('code-block-header')).toBeUndefined()
    expect(rect(part('code-block-pre')).top - rect(part('code-block')).top).toBeLessThanOrEqual(parseFloat(getComputedStyle(part('code-block')).borderTopWidth) + 0.5)
  })

  it('cuts a long label with an ellipsis and keeps the button, at 320 px', () => {
    renderInBrowser(
      <Box width={320}>
        <CodeBlock code={sample} label={`src/components/common/${'Deeply'.repeat(20)}/index.tsx`} language="TypeScript" />
      </Box>
    )
    const label = part('code-block-label')

    expect(label.scrollWidth).toBeGreaterThan(label.clientWidth)
    expect(getComputedStyle(label).textOverflow).toBe('ellipsis')
    expect(rect(part('code-block-copy')).right).toBeLessThanOrEqual(rect(part('code-block')).right)
    noSidewaysScroll()
  })

  it('scrolls the long lines inside the block, with no sideways scroll of the page, at 320 px', () => {
    renderInBrowser(
      <Box width={320}>
        <CodeBlock code={longLine} label="long.ts" />
      </Box>
    )
    const pre = part('code-block-pre')

    expect(pre.scrollWidth).toBeGreaterThan(pre.clientWidth)
    expect(getComputedStyle(pre).overflowX).toBe('auto')
    expect(getComputedStyle(pre).whiteSpace).toBe('pre')
    noSidewaysScroll()
  })

  it('breaks the long lines and the long words with wrap, and does not scroll', () => {
    renderInBrowser(
      <Box width={320}>
        <CodeBlock code={`${longLine}\n${longWord}`} label="long.ts" wrap />
      </Box>
    )
    const pre = part('code-block-pre')
    const lineHeight = parseFloat(getComputedStyle(pre).lineHeight)

    expect(pre.scrollWidth).toBeLessThanOrEqual(pre.clientWidth)
    expect(getComputedStyle(pre).whiteSpace).toBe('pre-wrap')
    expect(pre.clientHeight).toBeGreaterThan(lineHeight * 6)
    noSidewaysScroll()
  })

  it('keeps the line breaks and the spaces of the code', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={'a\n  b\n    c'} />
      </Box>
    )
    const code = part('code-block-code')
    const text = code.firstChild as Text
    const leftOf = (index: number) => {
      const range = document.createRange()

      range.setStart(text, index)
      range.setEnd(text, index + 1)

      return range.getBoundingClientRect()
    }
    const [a, b, c] = ['a', 'b', 'c'].map((letter) => leftOf((text.textContent as string).indexOf(letter)))

    expect(b.top).toBeGreaterThan(a.top)
    expect(c.top).toBeGreaterThan(b.top)
    expect(b.left - a.left).toBeCloseTo(2 * a.width, 0)
    expect(c.left - b.left).toBeCloseTo(2 * a.width, 0)
    expect(getComputedStyle(code).whiteSpace).toBe('pre')
  })

  it('draws the code in the monospace font of the theme and keeps the code and the bar apart', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample} label="total.ts" />
      </Box>
    )
    const pre = part('code-block-pre')
    const mono = getComputedStyle(document.documentElement).getPropertyValue('--enchase-font-mono').trim()

    expect(mono).not.toBe('')
    expect(unquoted(getComputedStyle(pre).fontFamily)).toBe(unquoted(mono))
    expect(unquoted(getComputedStyle(part('code-block-code')).fontFamily)).toBe(unquoted(mono))
    expect(unquoted(getComputedStyle(part('code-block-label')).fontFamily)).not.toBe(unquoted(mono))
    expect(parseFloat(getComputedStyle(pre).paddingLeft)).toBeCloseTo(rem(), 0)
  })
})

describe('CodeBlock in RTL', () => {
  it('mirrors the bar: the label at the right and the button at the left', () => {
    renderInBrowser(
      <>
        <Box width={640} dir="ltr">
          <CodeBlock code={sample} label="total.ts" language="TypeScript" />
        </Box>
        <Box width={640} dir="rtl">
          <CodeBlock code={sample} label="total.ts" language="TypeScript" />
        </Box>
      </>
    )
    const [ltr, rtl] = parts('code-block')
    const at = (block: HTMLElement, name: string) => rect(part(name, 0, block))

    expect(at(ltr, 'code-block-label').left).toBeLessThan(at(ltr, 'code-block-copy').left)
    expect(at(rtl, 'code-block-label').right).toBeGreaterThan(at(rtl, 'code-block-copy').right)
    expect(at(rtl, 'code-block-copy').left).toBeLessThan(at(rtl, 'code-block-language').left)
    expect(Math.abs(at(rtl, 'code-block-copy').left - rect(rtl).left - (rect(ltr).right - at(ltr, 'code-block-copy').right))).toBeLessThanOrEqual(1)
  })

  it('keeps the code from the left to the right, aligned to the left, with the numbers at the left', () => {
    renderInBrowser(
      <Box width={640} dir="rtl">
        <CodeBlock code={'a\n  b = 1'} showLineNumbers label="total.ts" />
      </Box>
    )
    const pre = part('code-block-pre')
    const numbers = parts('code-block-line-number')
    const first = document.createRange()

    first.selectNodeContents(part('code-block-code').children[0].lastChild as Node)

    expect(getComputedStyle(pre).direction).toBe('ltr')
    expect(getComputedStyle(part('code-block-code')).direction).toBe('ltr')
    expect(rect(numbers[0]).left).toBeLessThan(first.getBoundingClientRect().left)
    expect(Math.abs(rect(numbers[0]).left - (rect(pre).left + parseFloat(getComputedStyle(pre).paddingLeft)))).toBeLessThanOrEqual(1)
    expect(rect(numbers[0]).left - rect(pre).left).toBeLessThan(rect(pre).right - rect(numbers[0]).right)
  })
})

describe('CodeBlock scroll and focus in a real browser', () => {
  it('does not take the focus when the code fits, and gives it to the copy button first when it does not', async () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code="short" label="short.ts" />
        <button type="button">After</button>
      </Box>
    )
    const pre = part('code-block-pre')

    expect(pre.scrollWidth).toBeLessThanOrEqual(pre.clientWidth)
    expect(pre.hasAttribute('tabindex')).toBe(false)

    await userEvent.tab()

    expect(document.activeElement).toBe(part('code-block-copy'))

    await userEvent.tab()

    expect(document.activeElement?.textContent).toBe('After')
  })

  it('takes the focus after the button when the code scrolls sideways, with the name of the label', async () => {
    renderInBrowser(
      <Box width={320}>
        <CodeBlock code={longLine} label="long.ts" />
        <button type="button">After</button>
      </Box>
    )
    const pre = part('code-block-pre')

    await expect.poll(() => pre.tabIndex).toBe(0)
    expect(pre.getAttribute('role')).toBe('group')
    expect(document.getElementById(pre.getAttribute('aria-labelledby') as string)?.textContent).toBe('long.ts')

    await userEvent.tab()
    expect(document.activeElement).toBe(part('code-block-copy'))

    await userEvent.tab()
    expect(document.activeElement).toBe(pre)

    await userEvent.tab()
    expect(document.activeElement?.textContent).toBe('After')
  })

  it('scrolls with the arrow keys when the pre has the focus', async () => {
    renderInBrowser(
      <Box width={320}>
        <CodeBlock code={longLine} label="long.ts" />
      </Box>
    )
    const pre = part('code-block-pre')

    await expect.poll(() => pre.tabIndex).toBe(0)

    pre.focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => pre.scrollLeft).toBeGreaterThan(0)

    const first = pre.scrollLeft

    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => pre.scrollLeft).toBeGreaterThan(first)
  })

  it('names the code with the default name when there is no label', async () => {
    renderInBrowser(
      <Box width={320}>
        <CodeBlock code={longLine} />
      </Box>
    )
    const pre = part('code-block-pre')

    await expect.poll(() => pre.tabIndex).toBe(0)
    expect(pre.getAttribute('aria-label')).toBe('Código')
    expect(pre.hasAttribute('aria-labelledby')).toBe(false)
  })

  it('draws the focus ring of the pre inside it, so the block does not clip it, and the ring of the button outside', async () => {
    renderInBrowser(
      <Box width={320}>
        <CodeBlock code={longLine} label="long.ts" />
      </Box>
    )
    const pre = part('code-block-pre')

    await expect.poll(() => pre.tabIndex).toBe(0)
    await userEvent.tab()

    const buttonStyle = getComputedStyle(part('code-block-copy'))

    expect(buttonStyle.outlineStyle).toBe('solid')
    expect(parseFloat(buttonStyle.outlineOffset)).toBeGreaterThan(0)
    expect(rect(part('code-block-copy')).top - 2 - 2).toBeGreaterThanOrEqual(rect(part('code-block')).top - 0.5)

    await userEvent.tab()

    const preStyle = getComputedStyle(pre)

    expect(document.activeElement).toBe(pre)
    expect(preStyle.outlineStyle).toBe('solid')
    expect(parseFloat(preStyle.outlineWidth)).toBeGreaterThanOrEqual(2)
    expect(parseFloat(preStyle.outlineOffset)).toBeLessThan(0)
  })

  it('limits the height with the hook, scrolls down, and takes the focus', async () => {
    const style = { '--enchase-code-block-max-height': '6rem' } as CSSProperties

    renderInBrowser(
      <div style={style}>
        <Box width={640}>
          <CodeBlock code={Array.from({ length: 30 }, (_, index) => `line ${index + 1}`).join('\n')} label="many.ts" />
        </Box>
      </div>
    )
    const pre = part('code-block-pre')

    await expect.poll(() => pre.tabIndex).toBe(0)
    expect(rect(pre).height).toBeLessThanOrEqual(6 * rem() + 0.5)
    expect(pre.scrollHeight).toBeGreaterThan(pre.clientHeight)
    expect(pre.scrollWidth).toBeLessThanOrEqual(pre.clientWidth)

    pre.focus()
    await userEvent.keyboard('{PageDown}')
    await expect.poll(() => pre.scrollTop).toBeGreaterThan(0)
  })

  it('has no maximum height by default', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={Array.from({ length: 60 }, (_, index) => `line ${index + 1}`).join('\n')} />
      </Box>
    )

    expect(getComputedStyle(part('code-block-pre')).maxHeight).toBe('none')
    expect(part('code-block-pre').scrollHeight).toBeLessThanOrEqual(part('code-block-pre').clientHeight)
  })

  it('stops taking the focus when the box grows enough to show all the code', async () => {
    renderInBrowser(
      <Box width={320}>
        <CodeBlock code={'x'.repeat(80)} label="x.ts" />
      </Box>
    )
    const box = document.querySelector<HTMLElement>('[data-testid="box"]') as HTMLElement
    const pre = part('code-block-pre')

    await expect.poll(() => pre.tabIndex).toBe(0)

    box.style.inlineSize = '900px'

    await expect.poll(() => pre.hasAttribute('tabindex')).toBe(false)
  })
})

describe('CodeBlock line numbers in a real browser', () => {
  it('aligns each number with its line and keeps them out of the text that is selected', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={'first\nsecond\nthird'} showLineNumbers />
      </Box>
    )
    const numbers = parts('code-block-line-number')
    const lines = [...part('code-block-code').children] as HTMLElement[]

    expect(numbers.map((number) => number.textContent)).toEqual(['1', '2', '3'])

    numbers.forEach((number, index) => {
      expect(Math.abs(rect(number).top - rect(lines[index]).top), `number ${index}`).toBeLessThanOrEqual(2)
      expect(rect(number).right, `number ${index} before the text`).toBeLessThan(rect(lines[index]).left + 10 * rem())
    })

    for (const number of numbers) expect(getComputedStyle(number).userSelect || getComputedStyle(number).webkitUserSelect).toBe('none')

    expect(new Set(numbers.map((number) => Math.round(rect(number).left))).size).toBe(1)
    expect(new Set(numbers.map((number) => Math.round(rect(number).right))).size).toBe(1)
  })

  const selected = isChromium ? it : it.skip

  selected('leaves the numbers out of the text of a selection of the whole code', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={'first\nsecond\nthird'} showLineNumbers />
      </Box>
    )
    const selection = window.getSelection() as Selection

    selection.selectAllChildren(part('code-block-pre'))

    expect(selection.toString().replace(/\s+/g, ' ').trim()).toBe('first second third')
  })

  it('grows the gutter with the number of digits and lines up the code of every line', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={Array.from({ length: 120 }, (_, index) => `line ${index + 1}`).join('\n')} showLineNumbers />
        <CodeBlock code={'one\ntwo'} showLineNumbers />
      </Box>
    )
    const [many, few] = parts('code-block-code')
    const widthOf = (root: HTMLElement) => rect(part('code-block-line-number', 0, root)).width
    const textLeft = (root: HTMLElement, index: number) => {
      const range = document.createRange()

      range.selectNodeContents((root.children[index] as HTMLElement).lastChild as Node)

      return range.getBoundingClientRect().left
    }

    expect(widthOf(many)).toBeGreaterThan(widthOf(few))
    expect(Math.abs(textLeft(many, 0) - textLeft(many, 99))).toBeLessThanOrEqual(0.5)
    expect(Math.abs(textLeft(many, 0) - textLeft(many, 9))).toBeLessThanOrEqual(0.5)
    expect(Math.abs(textLeft(few, 0) - textLeft(few, 1))).toBeLessThanOrEqual(0.5)
    expect(rect(part('code-block-line-number', 119, many)).right).toBeCloseTo(rect(part('code-block-line-number', 0, many)).right, 0)
  })

  it('numbers the line and not the visual line when a long line wraps, and hangs the continuation under the code', () => {
    renderInBrowser(
      <Box width={320}>
        <CodeBlock code={`short\n${longLine}\nend`} showLineNumbers wrap />
      </Box>
    )
    const numbers = parts('code-block-line-number')
    const lines = [...part('code-block-code').children] as HTMLElement[]
    const lineHeight = parseFloat(getComputedStyle(part('code-block-pre')).lineHeight)
    const range = document.createRange()

    expect(numbers).toHaveLength(3)

    range.selectNodeContents(lines[1].lastChild as Node)
    const fragments = [...range.getClientRects()]
    const starts = fragments.filter((box, index) => fragments.findIndex((other) => Math.round(other.top) === Math.round(box.top)) === index).map((box) => box.left)

    expect(starts.length).toBeGreaterThan(3)
    expect(rect(lines[1]).height).toBeGreaterThan(lineHeight * 3)
    expect(Math.abs(rect(numbers[1]).top - rect(lines[1]).top)).toBeLessThanOrEqual(2)
    expect(Math.max(...starts) - Math.min(...starts)).toBeLessThanOrEqual(1)
    expect(Math.min(...starts)).toBeGreaterThanOrEqual(rect(numbers[1]).right)
    expect(rect(numbers[2]).top).toBeGreaterThan(rect(lines[1]).bottom - lineHeight)
    noSidewaysScroll()
  })

  it('gives an empty line the height of a line', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={'a\n\nb'} showLineNumbers />
      </Box>
    )
    const lines = [...part('code-block-code').children] as HTMLElement[]

    expect(rect(lines[1]).height).toBeCloseTo(rect(lines[0]).height, 0)
  })

  it('keeps the tokens of the children when it numbers the lines', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample} showLineNumbers>
          {highlighted}
        </CodeBlock>
      </Box>
    )

    const code = part('code-block-code')

    expect(parts('code-block-line-number')).toHaveLength(3)
    expect(code.querySelectorAll('[data-token]')).toHaveLength(21)
    expect(code.querySelector('[data-token="comment"]')?.textContent).toBe('// total of the cart')
    expect([...code.children].map((line) => (line.lastElementChild ?? line).getAttribute('data-token'))).toEqual(['comment', 'punctuation', 'punctuation'])
  })
})

describe('CodeBlock tokens in a real browser', () => {
  it('paints each kind of token in its own color and leaves the rest in the color of the code', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample}>{highlighted}</CodeBlock>
      </Box>
    )
    const code = part('code-block-code')
    const colorOf = (token: string) => getComputedStyle(code.querySelector(`[data-token="${token}"]`) as HTMLElement).color
    const base = getComputedStyle(part('code-block-pre')).color
    const distinct = ['keyword', 'string', 'number', 'function', 'variable'].map(colorOf)

    expect(new Set(distinct).size).toBe(distinct.length)

    for (const token of tokens) expect(colorOf(token), token).not.toBe('')

    expect(distinct.every((color) => color !== base)).toBe(true)
    expect(colorOf('comment')).toBe(colorOf('punctuation'))
    expect(colorOf('comment')).not.toBe(base)
    expect(getComputedStyle(code).color).toBe(base)
  })

  it('lets each hook change the color of its kind of token, and only of it', () => {
    const style = Object.fromEntries(tokens.map((token, index) => [`--enchase-code-block-token-${token}-color`, `rgb(${index + 1}, ${index + 1}, ${index + 1})`])) as CSSProperties

    renderInBrowser(
      <div style={style}>
        <Box width={640}>
          <CodeBlock code={sample}>{highlighted}</CodeBlock>
        </Box>
      </div>
    )
    const code = part('code-block-code')

    tokens.forEach((token, index) => {
      expect(getComputedStyle(code.querySelector(`[data-token="${token}"]`) as HTMLElement).color, token).toBe(`rgb(${index + 1}, ${index + 1}, ${index + 1})`)
    })
  })

  it('colors the spans with a data-token that come from any depth of the children', () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code="x">
          <span>
            <b>
              <span data-token="keyword">deep</span>
            </b>
          </span>
        </CodeBlock>
      </Box>
    )

    expect(getComputedStyle(part('code-block-code').querySelector('[data-token]') as HTMLElement).color).not.toBe(getComputedStyle(part('code-block-pre')).color)
  })

  it('does not color a span with a data-token outside the code of the block', () => {
    renderInBrowser(
      <Box width={640}>
        <span data-testid="outside" data-token="keyword">
          outside
        </span>
        <CodeBlock code="x" label={<span data-testid="inside">label</span>} />
      </Box>
    )

    expect(getComputedStyle(document.querySelector('[data-testid="outside"]') as HTMLElement).color).toBe(getComputedStyle(document.body).color)
  })
})

describe('CodeBlock hooks in a real browser', () => {
  it('lets the hooks change the colors, the font, the spacing and the corners', () => {
    const style = {
      '--enchase-code-block-background': 'rgb(1, 2, 3)',
      '--enchase-code-block-border-color': 'rgb(4, 5, 6)',
      '--enchase-code-block-radius': '2rem',
      '--enchase-code-block-header-background': 'rgb(7, 8, 9)',
      '--enchase-code-block-header-padding-inline': '2rem',
      '--enchase-code-block-label-color': 'rgb(10, 11, 12)',
      '--enchase-code-block-language-color': 'rgb(13, 14, 15)',
      '--enchase-code-block-pre-color': 'rgb(16, 17, 18)',
      '--enchase-code-block-pre-font-size': '1.5rem',
      '--enchase-code-block-pre-font-family': 'Georgia, serif',
      '--enchase-code-block-pre-padding-block': '2rem',
      '--enchase-code-block-pre-padding-inline': '3rem',
      '--enchase-code-block-copy-color': 'rgb(19, 20, 21)',
      '--enchase-code-block-copy-radius': '0px'
    } as CSSProperties

    renderInBrowser(
      <div style={style}>
        <Box width={640}>
          <CodeBlock code={sample} label="total.ts" language="ts" />
        </Box>
      </div>
    )
    const block = getComputedStyle(part('code-block'))
    const pre = getComputedStyle(part('code-block-pre'))

    expect(block.backgroundColor).toBe('rgb(1, 2, 3)')
    expect(block.borderTopColor).toBe('rgb(4, 5, 6)')
    expect(block.borderTopLeftRadius).toBe(`${2 * rem()}px`)
    expect(getComputedStyle(part('code-block-header')).backgroundColor).toBe('rgb(7, 8, 9)')
    expect(parseFloat(getComputedStyle(part('code-block-header')).paddingLeft)).toBeCloseTo(2 * rem(), 0)
    expect(getComputedStyle(part('code-block-label')).color).toBe('rgb(10, 11, 12)')
    expect(getComputedStyle(part('code-block-language')).color).toBe('rgb(13, 14, 15)')
    expect(pre.color).toBe('rgb(16, 17, 18)')
    expect(pre.fontSize).toBe(`${1.5 * rem()}px`)
    expect(pre.fontFamily).toBe('Georgia, serif')
    expect(parseFloat(pre.paddingTop)).toBeCloseTo(2 * rem(), 0)
    expect(parseFloat(pre.paddingLeft)).toBeCloseTo(3 * rem(), 0)
    expect(getComputedStyle(part('code-block-copy')).color).toBe('rgb(19, 20, 21)')
    expect(getComputedStyle(part('code-block-copy')).borderTopLeftRadius).toBe('0px')
  })

  it('lets the hooks change the numbers', () => {
    const style = { '--enchase-code-block-line-number-color': 'rgb(1, 2, 3)', '--enchase-code-block-line-number-margin-inline-end': '3rem' } as CSSProperties

    renderInBrowser(
      <div style={style}>
        <Box width={640}>
          <CodeBlock code={'a\nb'} showLineNumbers />
        </Box>
      </div>
    )
    const [number] = parts('code-block-line-number')
    const range = document.createRange()

    range.selectNodeContents((part('code-block-code').children[0] as HTMLElement).lastChild as Node)

    expect(getComputedStyle(number).color).toBe('rgb(1, 2, 3)')
    expect(range.getBoundingClientRect().left - rect(number).right).toBeCloseTo(3 * rem(), 0)
  })

  it('makes the button as large as the touch target of the theme, never under 24 px', () => {
    renderInBrowser(
      <Box width={640}>
        <span data-testid="target" style={{ display: 'block', inlineSize: 'max(24px, var(--enchase-hit-size, 40px))' }} />
        <CodeBlock code={sample} label="total.ts" />
      </Box>
    )
    const box = rect(part('code-block-copy'))
    const size = rect(document.querySelector('[data-testid="target"]') as HTMLElement).width

    expect(box.width).toBeCloseTo(size, 0)
    expect(box.height).toBeCloseTo(size, 0)
    expect(box.width).toBeGreaterThanOrEqual(24)
  })
})

describe('CodeBlock copy in a real browser', () => {
  it('copies the code that was given, with the clipboard granted, and shows and announces it for a moment', async () => {
    const written = grantClipboard()

    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample} label="total.ts" showLineNumbers>
          {highlighted}
        </CodeBlock>
      </Box>
    )
    const button = part('code-block-copy')
    const status = document.querySelector<HTMLElement>('[role="status"]') as HTMLElement

    expect(button.getAttribute('aria-label')).toBe('Copiar código')
    expect(status.textContent).toBe('')

    await userEvent.click(button)

    await expect.poll(() => button.getAttribute('data-state')).toBe('copied')
    expect(written).toEqual([sample])
    expect(status.textContent).toBe('Código copiado')
    expect(button.querySelector('svg')?.getAttribute('data-icon')).toBe('check')
    expect(button.getAttribute('aria-label')).toBe('Copiar código')

    await expect.poll(() => button.getAttribute('data-state'), { timeout: 4000 }).toBe('idle')
    expect(status.textContent).toBe('')
    expect(button.querySelector('svg')?.getAttribute('data-icon')).toBeNull()
  })

  it('copies with the keyboard', async () => {
    const written = grantClipboard()

    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample} />
      </Box>
    )

    await userEvent.tab()
    await userEvent.keyboard('{Enter}')

    await expect.poll(() => written.length).toBe(1)

    await userEvent.keyboard(' ')

    await expect.poll(() => written.length).toBe(2)
  })

  it('announces the failure, with the icon of the failure, when the browser denies the clipboard', async () => {
    denyClipboard()

    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample} label="total.ts" />
      </Box>
    )
    const button = part('code-block-copy')

    await userEvent.click(button)

    await expect.poll(() => button.getAttribute('data-state')).toBe('failed')
    expect(document.querySelector('[role="status"]')?.textContent).toBe('Não foi possível copiar')
    expect(button.querySelector('svg')?.getAttribute('data-icon')).toBe('alert-triangle')

    await expect.poll(() => button.getAttribute('data-state'), { timeout: 4000 }).toBe('idle')
  })

  it('announces the failure, and throws nothing, when the browser has no clipboard', async () => {
    withoutClipboard()
    const errors: unknown[] = []
    const onError = (event: ErrorEvent) => errors.push(event.error)
    const onRejection = (event: PromiseRejectionEvent) => errors.push(event.reason)

    window.addEventListener('error', onError)
    window.addEventListener('unhandledrejection', onRejection)

    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample} />
      </Box>
    )

    await userEvent.click(part('code-block-copy'))

    await expect.poll(() => part('code-block-copy').getAttribute('data-state')).toBe('failed')
    await new Promise((resolve) => setTimeout(resolve, 50))
    window.removeEventListener('error', onError)
    window.removeEventListener('unhandledrejection', onRejection)

    expect(errors).toEqual([])
    expect(document.querySelector('[role="status"]')?.textContent).toBe('Não foi possível copiar')
  })

  it('shows the copied icon in the color of success and the failed one in the color of the error', async () => {
    grantClipboard()
    renderInBrowser(
      <Box width={640}>
        <span data-testid="success" style={{ color: 'var(--enchase-color-success)' }} />
        <span data-testid="error" style={{ color: 'var(--enchase-color-error)' }} />
        <CodeBlock code={sample} />
      </Box>
    )
    const button = part('code-block-copy')
    const probe = (name: string) => getComputedStyle(document.querySelector(`[data-testid="${name}"]`) as HTMLElement).color

    await userEvent.click(button)
    await expect.poll(() => button.getAttribute('data-state')).toBe('copied')
    await waitForSettled(() => button)

    expect(getComputedStyle(button).color).toBe(probe('success'))

    denyClipboard()
    await expect.poll(() => button.getAttribute('data-state'), { timeout: 4000 }).toBe('idle')
    await userEvent.click(button)
    await expect.poll(() => button.getAttribute('data-state')).toBe('failed')
    await waitForSettled(() => button)

    expect(getComputedStyle(button).color).toBe(probe('error'))
  })

  it('lightens the button under the pointer, and only fades the color', async () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample} />
      </Box>
    )
    const button = part('code-block-copy')

    expect(getComputedStyle(button).backgroundColor).toBe('rgba(0, 0, 0, 0)')

    await userEvent.hover(button)
    await expect.poll(() => getComputedStyle(button).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(button).transitionProperty).toContain('background-color')
    expect(getComputedStyle(button).transform).toBe('none')
  })

  it('keeps no spatial motion with reduced motion on', async () => {
    await setReducedMotion('reduce')
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample} label="total.ts" language="ts" showLineNumbers />
      </Box>
    )

    for (const element of document.body.querySelectorAll('[data-slot^="code-block"]')) {
      expect(getComputedStyle(element).transform, element.getAttribute('data-slot') ?? '').toBe('none')
      expect(getComputedStyle(element).animationName).toBe('none')
    }
  })
})

describe('CodeBlock in forced colors', () => {
  const run = unlessWebkit('forcedColors') ? it : it.skip

  run('keeps the border of the block and of the bar, the button and the numbers visible', async () => {
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={'a\nb'} label="total.ts" language="ts" showLineNumbers />
      </Box>
    )

    await setForcedColors('active')
    const block = getComputedStyle(part('code-block'))
    const header = getComputedStyle(part('code-block-header'))
    const background = block.backgroundColor

    expect(block.borderTopWidth).not.toBe('0px')
    expect(block.borderTopColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(header.borderBottomWidth).not.toBe('0px')
    expect(header.borderBottomColor).not.toBe('rgba(0, 0, 0, 0)')

    for (const slot of ['code-block-copy', 'code-block-line-number', 'code-block-label', 'code-block-pre']) expect(getComputedStyle(part(slot)).color, slot).not.toBe(background)

    expect(getComputedStyle(part('code-block-copy').querySelector('svg') as SVGElement).stroke).not.toBe('none')
  })

  run('draws the focus ring of the pre and of the button in forced colors', async () => {
    renderInBrowser(
      <Box width={320}>
        <CodeBlock code={longLine} label="long.ts" />
      </Box>
    )

    await setForcedColors('active')
    await expect.poll(() => part('code-block-pre').tabIndex).toBe(0)
    await userEvent.tab()

    expect(getComputedStyle(part('code-block-copy')).outlineStyle).toBe('solid')

    await userEvent.tab()

    expect(document.activeElement).toBe(part('code-block-pre'))
    expect(getComputedStyle(part('code-block-pre')).outlineStyle).toBe('solid')
    expect(getComputedStyle(part('code-block-pre')).outlineColor).not.toBe('rgba(0, 0, 0, 0)')
  })

  run('tells the three states of the button apart by the icon, not by color', async () => {
    grantClipboard()
    renderInBrowser(
      <Box width={640}>
        <CodeBlock code={sample} />
      </Box>
    )

    await setForcedColors('active')
    const button = part('code-block-copy')
    const shapes = new Set<string | null>([button.querySelector('svg')?.innerHTML ?? null])

    await userEvent.click(button)
    await expect.poll(() => button.getAttribute('data-state')).toBe('copied')
    shapes.add(button.querySelector('svg')?.innerHTML ?? null)

    expect(shapes.size).toBe(2)
  })
})

describe('CodeBlock colors in a real browser', () => {
  const combinations = builtInStyleEntries.flatMap(([name, style]) => (['light', 'dark'] as const).map((mode) => [name, mode, style] as const))

  it.each(combinations)('keeps every text at 4.5:1 and the icon of the button at 3:1 on the %s style in the %s theme', async (_name, mode, style) => {
    paintBody()
    grantClipboard()
    renderInBrowser(
      <Box width={800}>
        <CodeBlock code={sample} label="total.ts" language="TypeScript" showLineNumbers>
          {highlighted}
        </CodeBlock>
      </Box>,
      'never',
      mode,
      { style }
    )
    await waitForSettled(() => document.body)
    const ratio = (foreground: string, background: string) => contrastRatio(foreground, background)
    const colorOf = (element: Element) => getComputedStyle(element).color
    const blockBackground = getComputedStyle(part('code-block')).backgroundColor
    const headerBackground = getComputedStyle(part('code-block-header')).backgroundColor
    const button = part('code-block-copy')

    for (const token of tokens) {
      const element = part('code-block-code').querySelector(`[data-token="${token}"]`) as HTMLElement

      expect(ratio(colorOf(element), blockBackground), `${token} on the block`).toBeGreaterThanOrEqual(4.5)

      for (const name of surfaces) expect(ratio(colorOf(element), surface(name)), `${token} on ${name}`).toBeGreaterThanOrEqual(4.5)
    }

    expect(ratio(colorOf(part('code-block-pre')), blockBackground), 'code').toBeGreaterThanOrEqual(4.5)
    expect(ratio(colorOf(part('code-block-line-number')), blockBackground), 'line number').toBeGreaterThanOrEqual(4.5)
    expect(ratio(colorOf(part('code-block-label')), headerBackground), 'label').toBeGreaterThanOrEqual(4.5)
    expect(ratio(colorOf(part('code-block-language')), headerBackground), 'language').toBeGreaterThanOrEqual(4.5)
    expect(ratio(colorOf(button), headerBackground), 'icon').toBeGreaterThanOrEqual(3)

    await userEvent.click(button)
    await expect.poll(() => button.getAttribute('data-state')).toBe('copied')
    await waitForSettled(() => document.body)

    expect(ratio(colorOf(button), headerBackground), 'icon copied').toBeGreaterThanOrEqual(3)

    denyClipboard()
    await expect.poll(() => button.getAttribute('data-state'), { timeout: 4000 }).toBe('idle')
    await userEvent.click(button)
    await expect.poll(() => button.getAttribute('data-state')).toBe('failed')
    await waitForSettled(() => document.body)

    expect(ratio(colorOf(button), headerBackground), 'icon failed').toBeGreaterThanOrEqual(3)
  })

  it.each(combinations)('has no accessibility violations on the %s style in the %s theme, in each layout and state', async (_name, mode, style) => {
    paintBody()
    denyClipboard()
    renderInBrowser(
      <main>
        <Box width={800}>
          <CodeBlock code={sample} label="total.ts" language="TypeScript" showLineNumbers>
            {highlighted}
          </CodeBlock>
          <CodeBlock code={sample} wrap />
          <CodeBlock code={sample} copy={false} label={<em>Label as a node</em>} language="ts" />
        </Box>
        <Box width={320}>
          <CodeBlock code={longLine} label="long.ts" language="TypeScript" showLineNumbers />
          <CodeBlock code={longLine} />
        </Box>
        <Box width={640} dir="rtl">
          <CodeBlock code={sample} label="total.ts" language="ts" />
        </Box>
      </main>,
      'never',
      mode,
      { style }
    )
    await waitForSettled(() => document.body)
    await expect.poll(() => parts('code-block-pre').filter((pre) => pre.tabIndex === 0).length).toBe(2)

    expect(await accessibilityViolations(document.body)).toEqual([])

    await userEvent.click(part('code-block-copy'))
    await expect.poll(() => part('code-block-copy').getAttribute('data-state')).toBe('failed')
    await waitForSettled(() => document.body)

    expect(await accessibilityViolations(document.body)).toEqual([])
  })
})
