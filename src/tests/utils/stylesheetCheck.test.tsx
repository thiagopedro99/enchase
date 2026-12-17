import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ColorModeProvider } from '@components/colorMode/index.tsx'
import UIProvider from '@components/uiProvider/index.tsx'
import { resetStylesheetCheck, stylesheetMessage, stylesheetProperty } from '@utils/stylesheetCheck.ts'

const chrome = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'

const happyDom = 'Mozilla/5.0 (X11; Linux x64) AppleWebKit/537.36 (KHTML, like Gecko) HappyDOM/15.0.0'

const asBrowser = (userAgent = chrome) => vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent)

let warn: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  resetStylesheetCheck()
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  document.documentElement.style.removeProperty(stylesheetProperty)
})

describe('the warning for a stylesheet that is not loaded, in development', () => {
  it('stays quiet in jsdom, whose user agent says so, since the tests of an app load no css', () => {
    expect(navigator.userAgent).toContain('jsdom')

    render(<ColorModeProvider storage={null}>x</ColorModeProvider>)
    render(<UIProvider>x</UIProvider>)

    expect(warn).not.toHaveBeenCalled()
  })

  it('stays quiet in happy-dom', () => {
    asBrowser(happyDom)

    render(<ColorModeProvider storage={null}>x</ColorModeProvider>)

    expect(warn).not.toHaveBeenCalled()
  })

  it('warns once, in English, with what to import, when a browser finds no sentinel', () => {
    asBrowser()

    render(<ColorModeProvider storage={null}>x</ColorModeProvider>)

    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(stylesheetMessage)
    expect(stylesheetMessage.startsWith('[enchase] ')).toBe(true)
    expect(stylesheetMessage).toContain("'enchase/styles.css'")
    expect(stylesheetMessage).toContain("'enchase/css/'")
    expect(stylesheetMessage).toContain("'enchase/css/index.json'")
  })

  it('warns once for any number of providers and renders, and from the UIProvider alone', () => {
    asBrowser()

    const first = render(<UIProvider>x</UIProvider>)

    first.rerender(<UIProvider>y</UIProvider>)
    render(
      <ColorModeProvider storage={null}>
        <UIProvider>z</UIProvider>
      </ColorModeProvider>
    )

    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('does not warn when the root has the sentinel, and does not look again afterwards', () => {
    asBrowser()
    document.documentElement.style.setProperty(stylesheetProperty, '1')

    render(<ColorModeProvider storage={null}>x</ColorModeProvider>)
    document.documentElement.style.removeProperty(stylesheetProperty)
    render(<UIProvider>x</UIProvider>)

    expect(warn).not.toHaveBeenCalled()
  })

  it('never looks in production', () => {
    asBrowser()
    vi.stubEnv('NODE_ENV', 'production')

    render(<ColorModeProvider storage={null}>x</ColorModeProvider>)
    render(<UIProvider>x</UIProvider>)

    expect(warn).not.toHaveBeenCalled()
  })

  it('keeps rendering the providers when the environment cannot be read, as in native ESM without a bundler', () => {
    asBrowser()
    vi.stubGlobal('process', undefined)

    expect(() => render(<UIProvider>x</UIProvider>)).not.toThrow()
    expect(() => render(<ColorModeProvider storage={null}>x</ColorModeProvider>)).not.toThrow()

    vi.unstubAllGlobals()

    expect(warn).not.toHaveBeenCalled()
  })

  it('waits for the load event while the document is loading, and warns only if the sentinel is still missing', () => {
    asBrowser()
    const state = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading')

    render(<ColorModeProvider storage={null}>x</ColorModeProvider>)
    render(<UIProvider>x</UIProvider>)

    expect(warn).not.toHaveBeenCalled()

    state.mockReturnValue('complete')
    window.dispatchEvent(new Event('load'))

    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('does not warn after the load event when the stylesheet arrived in the meantime', () => {
    asBrowser()
    const state = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading')

    render(<ColorModeProvider storage={null}>x</ColorModeProvider>)
    document.documentElement.style.setProperty(stylesheetProperty, '1')
    state.mockReturnValue('complete')
    window.dispatchEvent(new Event('load'))

    expect(warn).not.toHaveBeenCalled()
  })

  it('names the property that the build of the package writes', () => {
    expect(stylesheetProperty).toBe('--enchase-stylesheet')
  })
})
