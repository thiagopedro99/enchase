type ClickLike = Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey' | 'defaultPrevented'>

type LinkAttributes = { target?: string | undefined; download?: unknown | undefined; native?: boolean | undefined }

const pathOf = (href: string) => {
  const path = href.split(/[?#]/)[0].replace(/\/+$/, '')

  return path === '' ? '/' : path
}

export const isSectionHref = (href: string) => href.startsWith('#')

export const isInternalHref = (href: string) => href.startsWith('/') && !href.startsWith('//')

const hasHash = (href: string) => href.includes('#') && href.slice(href.indexOf('#') + 1) !== ''

export const isSamePageHash = (href: string, currentHref: string | undefined) => currentHref !== undefined && isInternalHref(href) && hasHash(href) && pathOf(href) === pathOf(currentHref)

export const isCurrentHref = (href: string, currentHref: string | undefined, exact?: boolean | undefined) => {
  if (currentHref === undefined || !isInternalHref(href)) return false

  const target = pathOf(href)
  const location = pathOf(currentHref)

  return target === '/' || exact === true ? location === target : location === target || location.startsWith(`${target}/`)
}

export const shouldNavigate = (href: string, event: ClickLike, { target, download, native }: LinkAttributes, currentHref?: string) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false
  if (native) return false
  if (target && target !== '_self') return false
  if (download !== undefined && download !== false) return false

  return isInternalHref(href) && !isSamePageHash(href, currentHref)
}
