const attributes = ['aria-label', 'title', 'placeholder', 'alt']

const clean = (text: string | null | undefined) => (text ?? '').replace(/\s+/g, ' ').trim()

const hasLetters = (text: string) => /\p{L}/u.test(text)

export const visibleTexts = (root: ParentNode = document.body) => {
  const found = new Set<string>()
  const add = (text: string | null | undefined) => {
    const value = clean(text)

    if (hasLetters(value)) found.add(value)
  }

  root.querySelectorAll('*').forEach((element) => {
    if (element.closest('pre, script, style')) return

    for (const node of element.childNodes) if (node.nodeType === Node.TEXT_NODE) add(node.textContent)
    for (const attribute of attributes) add(element.getAttribute(attribute))
  })

  return found
}

export const leftInPortuguese = (portuguese: Set<string>, english: Set<string>, allowed: (string | RegExp)[]) =>
  [...english].filter((text) => portuguese.has(text) && !allowed.some((item) => (typeof item === 'string' ? item === text : item.test(text))))
