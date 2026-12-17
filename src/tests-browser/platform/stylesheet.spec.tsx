import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { layered as builtLayeredCss, plain as builtPlainCss } from 'virtual:enchase-consumer-css'
import { ColorModeProvider as BuiltColorModeProvider, UIProvider as BuiltUIProvider } from '../../../dist-lib/index.js'
import layeredCss from '../../../dist-lib/styles.layer.css?inline'
import plainCss from '../../../dist-lib/styles.css?inline'
import themeCss from '../../../dist-lib/theme.css?inline'
import { ColorModeProvider } from '@components/colorMode/index.tsx'
import UIProvider from '@components/uiProvider/index.tsx'
import { resetStylesheetCheck, stylesheetMessage, stylesheetProperty } from '@utils/stylesheetCheck.ts'

const componentFiles = import.meta.glob<string>('../../../dist-lib/css/*.css', { query: '?inline', import: 'default', eager: true })

const added: HTMLStyleElement[] = []

const addStyle = (css: string) => {
  const style = document.createElement('style')

  style.textContent = css
  document.head.append(style)
  added.push(style)

  return style
}

const sentinelValue = () => getComputedStyle(document.documentElement).getPropertyValue(stylesheetProperty).trim()

const setup = document.head.querySelector('style[data-enchase-sentinel]') as HTMLStyleElement

let warn: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  setup.remove()
  resetStylesheetCheck()
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(() => {
  vi.restoreAllMocks()
  added.splice(0).forEach((style) => style.remove())
  document.head.append(setup)
  resetStylesheetCheck()
})

describe('the warning for a stylesheet that is not loaded, in a real browser', () => {
  it('warns once, with the message that says what to import, when the page has no stylesheet of the library', () => {
    expect(sentinelValue()).toBe('')

    render(
      <ColorModeProvider storage={null}>
        <UIProvider>x</UIProvider>
      </ColorModeProvider>
    )
    render(<ColorModeProvider storage={null}>y</ColorModeProvider>)

    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(stylesheetMessage)
    expect(String(warn.mock.calls[0]?.[0])).toMatch(/^\[enchase\] .*enchase\/styles\.css.*enchase\/css\/index\.json/)
  })

  it('warns once from the providers of the package build as well', () => {
    render(
      <BuiltColorModeProvider storage={null}>
        <BuiltUIProvider>x</BuiltUIProvider>
      </BuiltColorModeProvider>
    )

    expect(warn).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['styles.css as it is published', () => plainCss],
    ['styles.layer.css as it is published', () => layeredCss],
    ['styles.css after the default build of Vite', () => builtPlainCss],
    ['styles.layer.css after the default build of Vite', () => builtLayeredCss]
  ])('does not warn, and the root has the sentinel, with %s', (_, css) => {
    addStyle(css())

    expect(sentinelValue()).toBe('1')

    render(
      <BuiltColorModeProvider storage={null}>
        <BuiltUIProvider>x</BuiltUIProvider>
      </BuiltColorModeProvider>
    )

    expect(warn).not.toHaveBeenCalled()
  })

  it('has the sentinel in each css file of a component, which is enough to not warn', () => {
    const names = Object.keys(componentFiles)

    expect(names.length).toBeGreaterThan(40)

    for (const name of names) {
      const style = addStyle(componentFiles[name] as string)

      expect(sentinelValue(), name).toBe('1')
      style.remove()
    }

    addStyle(componentFiles[names[0] as string] as string)
    render(<BuiltColorModeProvider storage={null}>x</BuiltColorModeProvider>)

    expect(warn).not.toHaveBeenCalled()
  })

  it('does not have the sentinel in the theme, so the theme alone still warns', () => {
    addStyle(themeCss)

    expect(sentinelValue()).toBe('')

    render(<BuiltColorModeProvider storage={null}>x</BuiltColorModeProvider>)

    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('waits for the load event while the document is loading, so a stylesheet that arrives by link is not missed', () => {
    const state = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading')

    render(<BuiltColorModeProvider storage={null}>x</BuiltColorModeProvider>)
    render(<BuiltUIProvider>x</BuiltUIProvider>)

    expect(warn).not.toHaveBeenCalled()

    addStyle(plainCss)
    state.mockReturnValue('complete')
    window.dispatchEvent(new Event('load'))

    expect(warn).not.toHaveBeenCalled()
  })

  it('warns after the load event when the stylesheet never arrived', () => {
    const state = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading')

    render(<BuiltColorModeProvider storage={null}>x</BuiltColorModeProvider>)

    expect(warn).not.toHaveBeenCalled()

    state.mockReturnValue('complete')
    window.dispatchEvent(new Event('load'))
    window.dispatchEvent(new Event('load'))

    expect(warn).toHaveBeenCalledTimes(1)
  })
})
