const attributes = ['aria-label', 'title', 'placeholder', 'alt']

const skipped = 'pre, code, script, style'

const clean = (text: string) => text.replace(/\s+/g, ' ').trim()

const hasOwnText = (element: Element) => Array.from(element.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && clean(node.textContent ?? '') !== '')

export const visibleTexts = (root: HTMLElement = document.body) => {
  const found = new Set<string>()

  for (const element of root.querySelectorAll('*')) {
    if (element.closest(skipped)) {
      if (element.tagName === 'PRE') found.add(clean(element.getAttribute('aria-label') ?? ''))

      continue
    }

    if (hasOwnText(element)) found.add(clean(element.textContent ?? ''))

    for (const name of attributes) found.add(clean(element.getAttribute(name) ?? ''))
  }

  return Array.from(found).filter((text) => /\p{L}/u.test(text))
}

export const leftInPortuguese = (portuguese: string[], english: string[], allowed: string[]) => english.filter((text) => portuguese.includes(text) && !allowed.includes(text))
